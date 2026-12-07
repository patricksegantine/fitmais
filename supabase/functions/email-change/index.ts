import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.0';
import {
  corsHeaders,
  jsonResponse,
  sendEmailViaTwilioSendGrid,
  sha256Hex,
} from '../_shared/security.ts';

function generateSixDigitCode(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse({ error: 'Não autenticado.' }, 401);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return jsonResponse({ error: 'Sessão inválida.' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const body = (await req.json()) as {
      action?: 'request' | 'confirm';
      newEmail?: string;
      code?: string;
    };

    if (body.action === 'request') {
      const newEmail = body.newEmail?.trim().toLowerCase();
      if (!newEmail || !newEmail.includes('@')) {
        return jsonResponse({ error: 'Informe um novo e-mail válido.' }, 400);
      }
      if (newEmail === user.email?.toLowerCase()) {
        return jsonResponse({ error: 'O novo e-mail deve ser diferente do atual.' }, 400);
      }

      const { data: existing } = await adminClient
        .from('perfis')
        .select('id')
        .eq('email', newEmail)
        .maybeSingle();

      if (existing) {
        return jsonResponse({ error: 'Este e-mail já está em uso por outro usuário.' }, 400);
      }

      // Invalida solicitações abertas anteriores
      await adminClient
        .from('email_change_tokens')
        .update({ used_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .is('used_at', null);

      const code = generateSixDigitCode();
      const tokenHash = await sha256Hex(code);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      await adminClient.from('email_change_tokens').insert({
        user_id: user.id,
        new_email: newEmail,
        token_hash: tokenHash,
        expires_at: expiresAt,
      });

      await sendEmailViaTwilioSendGrid({
        to: newEmail,
        subject: 'FitMais — Código de verificação do novo e-mail',
        html: `
          <div style="font-family: Arial, sans-serif; background:#292929; color:#f4f4f5; padding:24px; border-radius:12px;">
            <h2 style="color:#F5681B; margin-top:0;">Confirme seu novo e-mail</h2>
            <p>Use o código abaixo para validar a alteração do seu e-mail no FitMais (válido por <strong>15 minutos</strong>):</p>
            <div style="font-size:32px; letter-spacing:6px; font-weight:bold; color:#fff; background:#1F1F1F; padding:16px 24px; border-radius:10px; display:inline-block; margin:16px 0;">
              ${code}
            </div>
            <p style="font-size:12px; color:#a1a1aa;">Se você não solicitou esta alteração, ignore este e-mail.</p>
          </div>
        `,
      });

      return jsonResponse({
        ok: true,
        message: `Código de validação enviado para ${newEmail}.`,
      });
    }

    if (body.action === 'confirm') {
      const code = body.code?.trim();
      if (!code) return jsonResponse({ error: 'Informe o código de validação.' }, 400);

      const tokenHash = await sha256Hex(code);
      const { data: tokenRow } = await adminClient
        .from('email_change_tokens')
        .select('*')
        .eq('user_id', user.id)
        .eq('token_hash', tokenHash)
        .is('used_at', null)
        .maybeSingle();

      if (!tokenRow) {
        return jsonResponse({ error: 'Código inválido ou já utilizado.' }, 400);
      }
      if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
        return jsonResponse({ error: 'Código expirado. Solicite um novo código.' }, 400);
      }

      const { error: authErr } = await adminClient.auth.admin.updateUserById(user.id, {
        email: tokenRow.new_email,
        email_confirm: true,
      });
      if (authErr) return jsonResponse({ error: authErr.message }, 400);

      await adminClient
        .from('perfis')
        .update({ email: tokenRow.new_email })
        .eq('id', user.id);

      await adminClient
        .from('email_change_tokens')
        .update({ used_at: new Date().toISOString() })
        .eq('id', tokenRow.id);

      return jsonResponse({
        ok: true,
        newEmail: tokenRow.new_email,
        message: 'E-mail alterado e validado com sucesso!',
      });
    }

    return jsonResponse({ error: 'Ação inválida.' }, 400);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Erro interno.' },
      500
    );
  }
});
