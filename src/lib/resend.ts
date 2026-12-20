import { Resend } from "resend";

export function createResend() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const resend = createResend();
  if (!resend || !process.env.RESEND_FROM_EMAIL) {
    throw new Error("Resend is not configured.");
  }
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL,
    to,
    subject,
    html,
  });
}
