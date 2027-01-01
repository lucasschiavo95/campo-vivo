import { Resend } from "resend";

export type AuthEmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export type AuthEmailSender = (message: AuthEmailMessage) => Promise<void>;

export function isResendConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim());
}

export function isEmailDeliveryEndpoint(method: string, path: string): boolean {
  if (method.toUpperCase() !== "POST") return false;
  return path === "/api/auth/request-password-reset" || path === "/api/auth/send-verification-email";
}

export function createResendMailer(env: NodeJS.ProcessEnv = process.env): AuthEmailSender {
  return async (message) => {
    const apiKey = env.RESEND_API_KEY?.trim();
    const from = env.EMAIL_FROM?.trim();
    if (!apiKey || !from) throw new Error("RESEND_NOT_CONFIGURED");

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
    });

    if (error) throw new Error(`RESEND_SEND_FAILED:${error.name}`);
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export function buildAuthEmail(kind: "verification" | "password-reset", to: string, url: string): AuthEmailMessage {
  const verification = kind === "verification";
  const title = verification ? "Confirme seu email" : "Redefina sua senha";
  const action = verification ? "Confirmar email" : "Criar nova senha";
  const description = verification
    ? "Use o link abaixo para confirmar o endereço de email da sua conta Campo Vivo."
    : "Recebemos uma solicitação para redefinir a senha da sua conta Campo Vivo.";
  const extra = verification
    ? "Se você não criou essa conta, pode ignorar esta mensagem."
    : "Se você não solicitou a redefinição, ignore esta mensagem; sua senha não será alterada.";
  const safeUrl = escapeHtml(url);

  return {
    to,
    subject: `${title} — Campo Vivo`,
    text: `${title}\n\n${description}\n\n${url}\n\n${extra}`,
    html: `<div style="font-family:Arial,sans-serif;color:#25332b;line-height:1.6"><h1>${title}</h1><p>${description}</p><p><a href="${safeUrl}" rel="noreferrer">${action}</a></p><p>${extra}</p><p>Campo Vivo · Gestão Rural</p></div>`,
  };
}
