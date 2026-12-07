import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.0';
import {
  corsHeaders,
  generateSecureToken,
  jsonResponse,
  sendEmailViaTwilioSendGrid,
  sha256Hex,
  validateStrongPassword,
} from '../_shared/security.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:5173';
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const body = (await req.json()) as {
      action?: 'request' | 'admin_request' | 'confirm';
      email?: string;
      userId?: string;
      token?: string;
      newPassword?: string;
    };

    // 1. Solicitação pelo próprio usuário ("Esqueci minha senha")
    if (body.action === 'request') {
      const email = body.email?.trim().toLowerCase();
      if (!email) return jsonResponse({ error: 'Informe o e-mail.' }, 400);

      const { data: perfil } = await adminClient
        .from('perfis')
        .select('id, nome, email, ativo')
        .eq('email', email)
        .maybeSingle();

      if (perfil && perfil.ativo) {
        await issueAndSendResetEmail(adminClient, appUrl, perfil.id, perfil.nome, email);
      }

      // Resposta genérica para evitar enumeração de e-mails
      return jsonResponse({
        ok: true,
        message: 'Se o e-mail estiver cadastrado e ativo, enviaremos o link de redefinição em instantes.',
      });
    }

    // 2. Solicitação disparada pelo Administrador para outro usuário
    if (body.action === 'admin_request') {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) return jsonResponse({ error: 'Não autenticado.' }, 401);

      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const {
        data: { user: caller },
      } = await userClient.auth.getUser();
      if (!caller) return jsonResponse({ error: 'Sessão inválida.' }, 401);

      const { data: callerPerfil } = await adminClient
        .from('perfis')
        .select('role, ativo')
        .eq('id', caller.id)
        .single();

      if (!callerPerfil || callerPerfil.role !== 'admin' || !callerPerfil.ativo) {
        return jsonResponse({ error: 'Apenas administradores podem disparar resets.' }, 403);
      }

      if (!body.userId) return jsonResponse({ error: 'userId é obrigatório.' }, 400);

      const { data: targetPerfil } = await adminClient
        .from('perfis')
        .select('id, nome, email')
        .eq('id', body.userId)
        .single();

      if (!targetPerfil?.email) {
        return jsonResponse({ error: 'Usuário não possui e-mail cadastrado.' }, 400);
      }

      await issueAndSendResetEmail(
        adminClient,
        appUrl,
        targetPerfil.id,
        targetPerfil.nome,
        targetPerfil.email
      );

      return jsonResponse({ ok: true, message: `Link de redefinição enviado para ${targetPerfil.email}.` });
    }

    // 3. Confirmação do reset com token + nova senha forte
    if (body.action === 'confirm') {
      const { token, newPassword } = body;
      if (!token || !newPassword) {
        return jsonResponse({ error: 'Token e nova senha são obrigatórios.' }, 400);
      }

      const policyError = validateStrongPassword(newPassword);
      if (policyError) return jsonResponse({ error: policyError }, 400);

      const tokenHash = await sha256Hex(token);
      const { data: tokenRow } = await adminClient
        .from('password_reset_tokens')
        .select('*')
        .eq('token_hash', tokenHash)
        .is('used_at', null)
        .maybeSingle();

      if (!tokenRow) {
        return jsonResponse({ error: 'Token inválido ou já utilizado.' }, 400);
      }

      if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
        return jsonResponse({ error: 'Este link de redefinição expirou. Solicite um novo.' }, 400);
      }

      const { error: updErr } = await adminClient.auth.admin.updateUserById(tokenRow.user_id, {
        password: newPassword,
      });
      if (updErr) return jsonResponse({ error: updErr.message }, 400);

      await adminClient
        .from('password_reset_tokens')
        .update({ used_at: new Date().toISOString() })
        .eq('id', tokenRow.id);

      return jsonResponse({ ok: true, message: 'Senha redefinida com sucesso!' });
    }

    return jsonResponse({ error: 'Ação inválida.' }, 400);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Erro interno.' },
      500
    );
  }
});

async function issueAndSendResetEmail(
  adminClient: ReturnType<typeof createClient>,
  appUrl: string,
  userId: string,
  nome: string,
  email: string
) {
  // Invalida tokens anteriores ainda abertos desse usuário
  await adminClient
    .from('password_reset_tokens')
    .update({ used_at: new Date().toISOString() })
    .eq('user_id', userId)
    .is('used_at', null);

  const rawToken = generateSecureToken();
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  await adminClient.from('password_reset_tokens').insert({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  const link = `${appUrl}/redefinir-senha?token=${rawToken}`;
  await sendEmailViaTwilioSendGrid({
    to: email,
    subject: 'FitMais — Redefinição de Senha (expira em 15 min)',
    html: `
      <div style="font-family: Arial, sans-serif; background:#292929; color:#f4f4f5; padding:24px; border-radius:12px;">
        <h2 style="color:#F5681B; margin-top:0;">Redefinição de Senha</h2>
        <p>Olá, <strong>${nome}</strong>. Recebemos uma solicitação para redefinir sua senha no FitMais.</p>
        <p>O link abaixo é válido por apenas <strong>15 minutos</strong> e pode ser usado uma única vez:</p>
        <p style="margin:24px 0;">
          <a href="${link}" style="background:#F5681B; color:#fff; padding:12px 20px; border-radius:8px; text-decoration:none; font-weight:bold;">
            Redefinir minha senha
          </a>
        </p>
        <p style="font-size:12px; color:#a1a1aa;">Se você não solicitou esta alteração, ignore este e-mail.</p>
      </div>
    `,
  });
}
