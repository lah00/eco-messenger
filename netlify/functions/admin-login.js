import crypto from 'node:crypto';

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

  const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
  const expected = (process.env.ADMIN_PASSCODE || '').trim();

  if (!expected) {
    return {
      statusCode: 503,
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        error: 'Configura ADMIN_PASSCODE en las variables de entorno de Netlify.',
      }),
    };
  }

  const a = Buffer.from(passcode, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return {
      statusCode: 401,
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({error: 'Contraseña de administrador incorrecta.'}),
    };
  }

  return {
    statusCode: 200,
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({authorized: true}),
  };
}
