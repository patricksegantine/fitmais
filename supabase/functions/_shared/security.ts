export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) return 'A senha deve ter no mínimo 8 caracteres.';
  if (!/[A-Z]/.test(password)) return 'A senha deve conter pelo menos 1 letra maiúscula.';
  if (!/[a-z]/.test(password)) return 'A senha deve conter pelo menos 1 letra minúscula.';
  if (!/[0-9]/.test(password)) return 'A senha deve conter pelo menos 1 número.';
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'A senha deve conter pelo menos 1 caractere especial.';
  }
  return null;
}

export function generateSecureToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateRandomStrongPassword(): string {
  const token = generateSecureToken().slice(0, 16);
  return `Fm!9${token}A`;
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sendEmailViaTwilioSendGrid(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const apiKey = Deno.env.get('TWILIO_SENDGRID_API_KEY');
  const fromEmail = Deno.env.get('EMAIL_FROM') || 'no-reply@fitmais.com';

  if (!apiKey) {
    throw new Error('TWILIO_SENDGRID_API_KEY não configurada nas variáveis da Edge Function.');
  }

  const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: params.to }] }],
      from: { email: fromEmail, name: 'FitMais Academia' },
      subject: params.subject,
      content: [{ type: 'text/html', value: params.html }],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Falha ao enviar e-mail via Twilio SendGrid (${res.status}): ${text}`);
  }
}
