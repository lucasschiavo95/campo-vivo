import { describe, expect, it } from "vitest";
import { buildBaseUrl, buildEmailPasswordOptions, cookieAttributes, isSignUpEnabled, parseAllowedHosts } from "./_core/authConfig";

const configuredEmailEnv = {
  ENABLE_SIGN_UP: "true",
  RESEND_API_KEY: "resend-test-key",
  EMAIL_FROM: "Campo Vivo <teste@notifications.example.test>",
};

describe("configuração de autenticação", () => {
  it("mantém cadastro bloqueado por padrão e exige verificação de email", () => {
    const options = buildEmailPasswordOptions({});
    expect(options).toMatchObject({
      enabled: true,
      disableSignUp: true,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 1800,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    });
    expect(isSignUpEnabled({})).toBe(false);
  });

  it("só permite cadastro quando há opt-in e credenciais/remetente Resend", () => {
    expect(isSignUpEnabled(configuredEmailEnv)).toBe(true);
    expect(buildEmailPasswordOptions(configuredEmailEnv).disableSignUp).toBe(false);
    expect(isSignUpEnabled({ ...configuredEmailEnv, ENABLE_SIGN_UP: "false" })).toBe(false);
    expect(isSignUpEnabled({ ...configuredEmailEnv, RESEND_API_KEY: " " })).toBe(false);
    expect(isSignUpEnabled({ ...configuredEmailEnv, EMAIL_FROM: "" })).toBe(false);
  });

  it("limpa e deduplica a lista de hosts permitidos", () => {
    expect(parseAllowedHosts(" preview.example, app.example,preview.example ,, "))
      .toEqual(["preview.example", "app.example"]);
  });

  it("usa baseURL dinâmica apenas quando há allowlist explícita", () => {
    expect(buildBaseUrl("https://campo.example", [])).toBe("https://campo.example");
    expect(buildBaseUrl("https://campo.example", ["preview.example"])).toEqual({
      allowedHosts: ["preview.example"],
      protocol: "auto",
      fallback: "https://campo.example",
    });
  });

  it("marca cookies Secure/SameSite=None em HTTPS e usa configuração local em HTTP", () => {
    expect(cookieAttributes("https://campo.example")).toEqual({
      sameSite: "none", secure: true, httpOnly: true,
    });
    expect(cookieAttributes("http://localhost:3000")).toEqual({
      sameSite: "lax", secure: false, httpOnly: true,
    });
  });
});
