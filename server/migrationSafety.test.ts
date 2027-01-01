import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationsDir = resolve(process.cwd(), "drizzle");
const migrationFileName = "0002_worried_vance_astro.sql";
if (!readdirSync(migrationsDir).includes(migrationFileName)) {
  throw new Error(`Migração esperada não encontrada: ${migrationFileName}`);
}
const sql = readFileSync(resolve(migrationsDir, migrationFileName), "utf8");
const normalizedSql = sql
  .replace(/--.*$/gm, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .toLowerCase();

function tableDefinition(tableName: string): string {
  const header = `CREATE TABLE \`${tableName}\` (`;
  const start = sql.indexOf(header);
  if (start < 0) throw new Error(`CREATE TABLE ausente: ${tableName}`);

  const bodyStart = start + header.length;
  const end = sql.indexOf("\n);", bodyStart);
  if (end < 0) throw new Error(`Definição SQL incompleta para: ${tableName}`);

  return sql.slice(bodyStart, end).replace(/\s+/g, " ").toLowerCase();
}

function expectColumn(tableName: string, declaration: string): void {
  expect(tableDefinition(tableName)).toContain(declaration.toLowerCase());
}

describe("segurança da migração inicial de contas", () => {
  it("cria as tabelas Better Auth e adiciona ownerUserId sem remover linhas legadas", () => {
    expect(sql).toContain("CREATE TABLE `user`");
    expect(sql).toContain("CREATE TABLE `session`");
    expect(sql).toContain("CREATE TABLE `account`");
    expect(sql).toContain("CREATE TABLE `verification`");
    expect(sql).toMatch(/ADD `ownerUserId` varchar\(255\)(?! NOT NULL)/);
    expect(sql).not.toMatch(/DROP\s+TABLE|DROP\s+COLUMN|DELETE\s+FROM/i);
  });

  it("declara colunas Better Auth obrigatórias com tipos e defaults esperados", () => {
    expectColumn("user", "`id` varchar(255) not null");
    expectColumn("user", "`name` varchar(255) not null");
    expectColumn("user", "`email` varchar(255) not null");
    expectColumn("user", "`emailVerified` boolean not null default false");
    expectColumn("user", "`role` varchar(32) not null default 'user'");
    expectColumn("user", "`createdAt` timestamp not null default (now())");
    expectColumn(
      "user",
      "`updatedAt` timestamp not null default (now()) on update current_timestamp"
    );

    expectColumn("account", "`id` varchar(255) not null");
    expectColumn("account", "`accountId` varchar(255) not null");
    expectColumn("account", "`providerId` varchar(255) not null");
    expectColumn("account", "`userId` varchar(255) not null");
    expectColumn("account", "`accessToken` text,");
    expectColumn("account", "`accessTokenExpiresAt` timestamp,");

    expectColumn("session", "`id` varchar(255) not null");
    expectColumn("session", "`expiresAt` timestamp not null");
    expectColumn("session", "`token` varchar(255) not null");
    expectColumn("session", "`userId` varchar(255) not null");

    expectColumn("verification", "`id` varchar(255) not null");
    expectColumn("verification", "`identifier` varchar(255) not null");
    expectColumn("verification", "`value` text not null");
    expectColumn("verification", "`expiresAt` timestamp not null");
  });

  it("declara as FKs com políticas de exclusão esperadas", () => {
    expect(normalizedSql).toContain(
      "add constraint `account_userid_user_id_fk` foreign key (`userid`) references `user`(`id`) on delete cascade"
    );
    expect(normalizedSql).toContain(
      "add constraint `session_userid_user_id_fk` foreign key (`userid`) references `user`(`id`) on delete cascade"
    );
    expect(normalizedSql).toContain(
      "add constraint `farm_records_owneruserid_user_id_fk` foreign key (`owneruserid`) references `user`(`id`) on delete restrict"
    );
  });

  it("cria índices Better Auth e índice composto de isolamento", () => {
    expect(normalizedSql).toContain(
      "create index `account_userid_idx` on `account` (`userid`)"
    );
    expect(normalizedSql).toContain(
      "create index `session_userid_idx` on `session` (`userid`)"
    );
    expect(normalizedSql).toContain(
      "create index `verification_identifier_idx` on `verification` (`identifier`)"
    );
    expect(normalizedSql).toContain(
      "create index `farm_records_owner_user_type_idx` on `farm_records` (`owneruserid`,`recordtype`)"
    );
  });

  it("não insere dados de demonstração ou usuários pré-criados", () => {
    expect(sql).not.toMatch(/^\s*(INSERT|REPLACE|UPDATE)\b/im);
  });
});
