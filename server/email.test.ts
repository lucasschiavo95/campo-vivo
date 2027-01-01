import { describe, expect, it } from "vitest";
import { buildAuthEmail, createResendMailer, isEmailDeliveryEndpoint, isResendConfigured } from "./_core/email";

describe("email transacional", () => {
  it("reconhece configuração Resend somente com chave e remetente não vazios", () => {
    expect(isResendConfigured({ RESEND_API_KEY: "key", EMAIL_FROM: "Campo Vivo <mail@example.com>" })).toBe(true);
    expect(isResendConfigured({ RESEND_API_KEY: "key", EMAIL_FROM: " " })).toBe(false);
    expect(isResendConfigured({ EMAIL_FROM: "Campo Vivo <mail@example.com>" })).toBe(false);
  });

  it("recusa enviar sem credenciais antes de qualquer chamada externa", async () => {
    const mailer = createResendMailer({});
    await expect(mailer({ to: "user@example.com", subject: "Teste", text: "Teste", html: "<p>Teste</p>" }))
      .rejects.toThrow("RESEND_NOT_CONFIGURED");
  });

  it("cria mensagem em texto e HTML escapando uma URL fornecida pelo Better Auth", () => {
    const message = buildAuthEmail("password-reset", "user@example.com", "https://campo.example/reset?a=1&b=<unsafe>");
    expect(message.to).toBe("user@example.com");
    expect(message.subject).toContain("Redefina sua senha");
    expect(message.text).toContain("https://campo.example/reset?a=1&b=<unsafe>");
    expect(message.html).toContain("&amp;b=&lt;unsafe&gt;");
  });

  it("bloqueia os endpoints de envio sem bloquear o consumo de token/reset", () => {
    expect(isEmailDeliveryEndpoint("POST", "/api/auth/request-password-reset")).toBe(true);
    expect(isEmailDeliveryEndpoint("POST", "/api/auth/send-verification-email")).toBe(true);
    expect(isEmailDeliveryEndpoint("POST", "/api/auth/reset-password")).toBe(false);
    expect(isEmailDeliveryEndpoint("GET", "/api/auth/verify-email")).toBe(false);
  });
});
