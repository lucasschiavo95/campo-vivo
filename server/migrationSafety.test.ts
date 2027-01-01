import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationsDir = resolve(process.cwd(), "drizzle");
const migrationFiles = readdirSync(migrationsDir).filter((file) => /^\d+_.+\.sql$/.test(file)).sort();
const latestMigration = migrationFiles.at(-1);

if (!latestMigration) throw new Error("Nenhuma migração Drizzle encontrada");
const sql = readFileSync(resolve(migrationsDir, latestMigration), "utf8");

describe("segurança da migração inicial de contas", () => {
  it("cria as tabelas Better Auth e adiciona ownerUserId sem remover linhas legadas", () => {
    expect(sql).toContain("CREATE TABLE `user`");
    expect(sql).toContain("CREATE TABLE `session`");
    expect(sql).toContain("CREATE TABLE `account`");
    expect(sql).toContain("CREATE TABLE `verification`");
    expect(sql).toMatch(/ADD `ownerUserId` varchar\(255\)(?! NOT NULL)/);
    expect(sql).not.toMatch(/DROP\s+TABLE|DROP\s+COLUMN|DELETE\s+FROM/i);
  });

  it("não insere dados de demonstração ou usuários pré-criados", () => {
    expect(sql).not.toMatch(/^\s*(INSERT|REPLACE|UPDATE)\b/im);
  });
});
