export default async function sendEmail({ to, subject, html, textFallback }) {
  const key = process.env.BREVO_API_KEY;

  // key nahi hai to dev mode: link terminal mein dikhao
  if (!key) {
    console.log("\n[DEV EMAIL] To:", to, "\nSubject:", subject, "\n", textFallback || "", "\n");
    return;
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      sender: {
        name: process.env.MAIL_FROM_NAME || "Billora",
        email: process.env.MAIL_FROM_EMAIL,
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo ${res.status}: ${body.slice(0, 200)}`);
  }
}