export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {statusCode: 405, body: 'Method Not Allowed'};
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {statusCode: 400, body: JSON.stringify({error: 'JSON inválido.'})};
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const handle = typeof body.handle === 'string' ? body.handle.trim() : '';

  if (!email || !code) {
    return {statusCode: 400, body: JSON.stringify({error: 'Falta el correo o el código.'})};
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      body: JSON.stringify({
        error: 'Configura RESEND_API_KEY en Netlify (Environment variables) para enviar correos.',
      }),
    };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL || 'Eco <onboarding@resend.dev>',
      to: [email],
      subject: 'Código de recuperación — Eco',
      html: `
        <div style="background:#000;color:#fff;padding:24px;font-family:sans-serif;border-radius:12px;">
          <h2 style="margin:0 0 12px;">Recuperación de cuenta en Eco</h2>
          <p style="color:#a3a3a3;font-size:14px;">Usuario: <strong>@${handle || 'eco'}</strong></p>
          <div style="margin:18px 0;padding:14px;background:#0a0a0a;border:1px solid #dc2626;border-radius:8px;font-family:monospace;font-size:28px;font-weight:bold;letter-spacing:6px;text-align:center;">
            ${code}
          </div>
          <p style="color:#737373;font-size:12px;">Este código expira en 15 minutos.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    return {statusCode: 500, body: JSON.stringify({error: 'Error al enviar el correo.'})};
  }

  return {
    statusCode: 200,
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({sent: true}),
  };
}
