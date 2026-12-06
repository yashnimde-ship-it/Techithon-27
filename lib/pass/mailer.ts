import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Sends mail from the fest Gmail account (D-017). GMAIL_APP_PASSWORD is a 16-character Google
 * "app password", never the account password. Server only.
 */
export const isMailConfigured = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

let transport: Transporter | null = null;
function getTransport() {
  transport ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") },
  });
  return transport;
}

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; cid?: string; contentType?: string }[];
};

/** Returns a friendly error string instead of throwing, so routes can show it. */
export async function sendMail(mail: Mail): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  if (!isMailConfigured()) return { ok: false, error: "Email isn't set up yet: add GMAIL_USER and GMAIL_APP_PASSWORD to .env." };
  try {
    const info = await getTransport().sendMail({ from: `"TECHITHON'27" <${process.env.GMAIL_USER}>`, ...mail });
    return { ok: true, id: String(info.messageId) };
  } catch (e) {
    const err = e as { code?: string; responseCode?: number };
    if (err.code === "EAUTH" || err.responseCode === 535) {
      return { ok: false, error: "Gmail refused the login. Check GMAIL_USER and that GMAIL_APP_PASSWORD is an app password (16 letters), then restart the server." };
    }
    if (err.code === "ESOCKET" || err.code === "ETIMEDOUT" || err.code === "ECONNECTION") {
      return { ok: false, error: "Couldn't reach Gmail. Check your internet connection." };
    }
    return { ok: false, error: "Gmail couldn't send the email. Try again in a minute." };
  }
}
