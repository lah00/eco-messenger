export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { email, code } = JSON.parse(event.body || "{}");
  if (!email || !code) {
    return { statusCode: 400, body: JSON.stringify({ error: "Falta correo o código." }) };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL || "Eco <onboarding@resend.dev>",
      to: [email],
      subject: "Código de recuperación — Eco",
      html: `<p>Tu código de recuperación para Eco es: <strong>${code}</strong></p>`,
    }),
  });

  if (!res.ok) {
    return { statusCode: 500, body: JSON.stringify({ error: "No se pudo enviar el correo." }) };
  }
  return { statusCode: 200, body: JSON.stringify({ sent: true }) };
}
