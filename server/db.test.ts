import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createPool: vi.fn(), drizzle: vi.fn() }));
vi.mock("mysql2/promise", () => ({ default: { createPool: mocks.createPool } }));
vi.mock("drizzle-orm/mysql2", () => ({ drizzle: mocks.drizzle }));

async function getFreshDb() {
  vi.resetModules();
  return (await import("./db")).getDb;
}

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", "mysql://test:pass@localhost:3306/campo_vivo_test");
  vi.stubEnv("DB_SSL_CA", "");
  mocks.createPool.mockReturnValue({ query: vi.fn(), execute: vi.fn() });
  mocks.drizzle.mockReturnValue({ mocked: true });
});
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("conexão MySQL", () => {
  it("exige validação TLS de cadeia e identidade em produção", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const getDb = await getFreshDb();
    await getDb();
    expect(mocks.createPool.mock.calls[0][0]).toMatchObject({
      ssl: { rejectUnauthorized: true, verifyIdentity: true },
    });
  });

  it("usa a CA configurada com quebras de linha decodificadas e validação habilitada", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("DB_SSL_CA", "-----BEGIN CERTIFICATE-----\\nlinha1\\nlinha2\\n-----END CERTIFICATE-----");
    const getDb = await getFreshDb();
    await getDb();
    expect(mocks.createPool.mock.calls[0][0]).toMatchObject({
      ssl: { ca: "-----BEGIN CERTIFICATE-----\nlinha1\nlinha2\n-----END CERTIFICATE-----", rejectUnauthorized: true, verifyIdentity: true },
    });
  });

  it("mantém HTTP sem TLS apenas em ambiente local sem CA definida", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const getDb = await getFreshDb();
    await getDb();
    expect(mocks.createPool.mock.calls[0][0]).not.toHaveProperty("ssl");
  });
});
