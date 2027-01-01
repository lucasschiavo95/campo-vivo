import { describe, expect, it } from "vitest";
import { buildBaseUrl, cookieAttributes, emailPasswordOptions, parseAllowedHosts } from "./_core/authConfig";

describe("configuração de autenticação", () => {
  it("mantém email/senha ativo para login, mas bloqueia cadastro até a integração de email", () => {
    expect(emailPasswordOptions).toMatchObject({ enabled: true, disableSignUp: true });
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
