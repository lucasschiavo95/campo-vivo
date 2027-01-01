import { afterEach, describe, expect, it, vi } from "vitest";
import { publicAppConfig, publicAppScript } from "./_core/publicConfig";
import { listLLMModels } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";
import { storageGetSignedUrl, storagePutPrivate, storagePutPublic } from "./storage";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("configuração pública e integrações mantidas", () => {
  it("expõe somente dados de navegador e não inclui segredos de servidor ou autenticação", () => {
    const env = {
      MANUS_API_URL: "https://api.example", MANUS_API_KEY: "server-only-test",
      MANUS_API_BROWSER_KEY: "public-browser-test", DATABASE_URL: "mysql://secret",
      BETTER_AUTH_SECRET: "auth-secret-test", BETTER_AUTH_URL: "https://private.example",
    };
    expect(publicAppConfig(env)).toEqual({ apiUrl: env.MANUS_API_URL, apiBrowserKey: env.MANUS_API_BROWSER_KEY });
    const script = publicAppScript(env);
    expect(script).toContain("__CAMPO_VIVO_CONFIG__");
    for (const secret of [env.MANUS_API_KEY, env.DATABASE_URL, env.BETTER_AUTH_SECRET]) expect(script).not.toContain(secret);
    expect(publicAppScript({ MANUS_API_URL: "</script><script>", MANUS_API_BROWSER_KEY: "" })).not.toContain("</script>");
  });

  it("não inventa endpoint de IA quando falta a URL de integração", async () => {
    vi.stubEnv("MANUS_API_URL", "");
    vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    await expect(listLLMModels()).rejects.toThrow("MANUS_API_URL");
    expect(request).not.toHaveBeenCalled();
  });

  it("persiste resultados de imagem por URL usando o armazenamento configurado", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example");
    vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ image: { url: "https://image.example/result.png", mimeType: "image/png" } })))
      .mockResolvedValueOnce(new Response(new Uint8Array([1, 2, 3])))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/object" })))
      .mockResolvedValueOnce(new Response(""));
    vi.stubGlobal("fetch", request);
    const image = await generateImage({ prompt: "test", originalImages: [] });
    expect(image.url).toMatch(/^\/manus-storage\/public\/generated\//);
    expect(request).toHaveBeenCalledTimes(4);
    expect(JSON.parse(request.mock.calls[0][1].body)).toHaveProperty("originalImages");
  });

  it("roteia armazenamento público/privado e limita URLs assinadas", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example");
    vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/pub" })))
      .mockResolvedValueOnce(new Response(""))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/priv" })))
      .mockResolvedValueOnce(new Response(""))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=300" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=60" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=3600" })));
    vi.stubGlobal("fetch", request);
    const pub = await storagePutPublic("avatars/a.png", "ok", "image/png");
    expect(pub.key).toMatch(/^public\/avatars\/a_[0-9a-f]{8}\.png$/);
    const priv = await storagePutPrivate("invoices/inv.pdf", "secret", "application/pdf");
    expect("url" in priv).toBe(false);
    expect(await storageGetSignedUrl(priv.key, 300)).toBe("https://cdn.example/priv?Expires=300");
    expect(new URL(String(request.mock.calls[4][0])).searchParams.get("path")).toBe(priv.key);
    await storageGetSignedUrl(priv.key, 30);
    expect(new URL(String(request.mock.calls[5][0])).searchParams.get("expires")).toBe("60");
    await storageGetSignedUrl(priv.key, 86400);
    expect(new URL(String(request.mock.calls[6][0])).searchParams.get("expires")).toBe("3600");
  });
});
