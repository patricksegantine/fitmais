import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.0';
import {
  corsHeaders,
  generateRandomStrongPassword,
  generateSecureToken,
  jsonResponse,
  sendEmailViaTwilioSendGrid,
  sha256Hex,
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

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse({ error: 'Não autenticado.' }, 401);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user: caller },
    } = await userClient.auth.getUser();
    if (!caller) return jsonResponse({ error: 'Sessão inválida.' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: callerPerfil } = await adminClient
      .from('perfis')
      .select('role, ativo')
      .eq('id', caller.id)
      .single();

    if (!callerPerfil || callerPerfil.role !== 'admin' || !callerPerfil.ativo) {
      return jsonResponse({ error: 'Apenas administradores podem cadastrar usuários.' }, 403);
    }

    const { nome, email, telefone, role } = (await req.json()) as {
      nome?: string;
      email?: string;
      telefone?: string;
      role?: 'admin' | 'recepcao' | 'treinador';
    };

    if (!nome?.trim() || !email?.trim() || !role) {
      return jsonResponse({ error: 'Nome, e-mail e perfil são obrigatórios.' }, 400);
    }
    if (!['admin', 'recepcao', 'treinador'].includes(role)) {
      return jsonResponse({ error: 'Perfil inválido.' }, 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email: normalizedEmail,
      password: generateRandomStrongPassword(),
      email_confirm: true,
      user_metadata: { nome: nome.trim() },
    });

    if (createErr || !created.user) {
      return jsonResponse({ error: createErr?.message || 'Erro ao criar usuário.' }, 400);
    }

    const { error: perfilErr } = await adminClient.from('perfis').insert({
      id: created.user.id,
      nome: nome.trim(),
      email: normalizedEmail,
      telefone: telefone?.trim() || null,
      role,
      ativo: true,
      em_turno: role === 'treinador',
    });

    if (perfilErr) {
      await adminClient.auth.admin.deleteUser(created.user.id);
      return jsonResponse({ error: perfilErr.message }, 400);
    }

    // Gera token de definição inicial de senha válido por 15 minutos
    const rawToken = generateSecureToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await adminClient.from('password_reset_tokens').insert({
      user_id: created.user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    const link = `${appUrl}/redefinir-senha?token=${rawToken}`;
    await sendEmailViaTwilioSendGrid({
      to: normalizedEmail,
      subject: 'Bem-vindo ao FitMais — Defina sua senha de acesso',
      html: `
        <div style="font-family: Arial, sans-serif; background:#292929; color:#f4f4f5; padding:24px; border-radius:12px;">
          <h2 style="color:#F5681B; margin-top:0;">Olá, ${nome.trim()}!</h2>
          <p>Seu acesso ao sistema <strong>FitMais</strong> foi criado como <strong>${role}</strong>.</p>
          <p>Clique no botão abaixo para definir sua senha (link válido por <strong>15 minutos</strong>):</p>
          <p style="margin:24px 0;">
            <a href="${link}" style="background:#F5681B; color:#fff; padding:12px 20px; border-radius:8px; text-decoration:none; font-weight:bold;">
              Definir minha senha
            </a>
          </p>
          <p style="font-size:12px; color:#a1a1aa;">A senha deve conter no mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial.</p>
        </div>
      `,
    });

    return jsonResponse({ ok: true, userId: created.user.id });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Erro interno.' },
      500
    );
  }
});
