import { beforeEach, describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";

vi.mock("./db", () => ({ getDb: vi.fn() }));

import { farmRecordsRouter } from "./farmRecords";
import { getDb } from "./db";

const userId = "better-auth-user-42";
const makeCaller = (id: string | null = userId) => farmRecordsRouter.createCaller({
  user: id ? { id, role: "user" } : null,
} as never);

const mocks = {
  select: vi.fn(), from: vi.fn(), where: vi.fn(), orderBy: vi.fn(),
  insert: vi.fn(), values: vi.fn(), update: vi.fn(), set: vi.fn(), delete: vi.fn(),
};

describe("farmRecords: isolamento por conta", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.orderBy.mockResolvedValue([]);
    mocks.where.mockReturnValue({ orderBy: mocks.orderBy });
    mocks.from.mockReturnValue({ where: mocks.where });
    mocks.select.mockReturnValue({ from: mocks.from });
    mocks.values.mockResolvedValue(undefined);
    mocks.insert.mockReturnValue({ values: mocks.values });
    mocks.set.mockReturnValue({ where: mocks.where });
    mocks.update.mockReturnValue({ set: mocks.set });
    mocks.delete.mockReturnValue({ where: mocks.where });
    vi.mocked(getDb).mockResolvedValue({
      select: mocks.select, insert: mocks.insert, update: mocks.update, delete: mocks.delete,
    } as never);
  });

  it("lista somente registros cujo ownerUserId é o id da sessão autenticada", async () => {
    await expect(makeCaller().list()).resolves.toEqual([]);
    const query = new MySqlDialect().sqlToQuery(mocks.where.mock.calls[0][0]);
    expect(query.sql).toContain("`farm_records`.`ownerUserId` = ?");
    expect(query.params).toEqual([userId]);
  });

  it("define o proprietário a partir da sessão ao criar", async () => {
    await expect(makeCaller().create({ recordType: "field", title: "Talhão Norte", details: { areaHa: "12" } }))
      .resolves.toEqual({ success: true });
    expect(mocks.values).toHaveBeenCalledWith({
      ownerUserId: userId, recordType: "field", title: "Talhão Norte", details: { areaHa: "12" },
    });
  });

  it("atualiza título/detalhes somente se o registro pertencer ao usuário da sessão", async () => {
    const details = { amount: "1250", type: "Despesa" };
    await expect(makeCaller().update({ id: 73, title: "Adubo revisado", details })).resolves.toEqual({ success: true });
    expect(mocks.set).toHaveBeenCalledWith({ title: "Adubo revisado", details });
    const query = new MySqlDialect().sqlToQuery(mocks.where.mock.calls[0][0]);
    expect(query.sql).toContain("`farm_records`.`id` = ?");
    expect(query.sql).toContain("`farm_records`.`ownerUserId` = ?");
    expect(query.params).toEqual([73, userId]);
  });

  it("remove somente dentro do escopo do usuário autenticado", async () => {
    await expect(makeCaller().remove({ id: 73 })).resolves.toEqual({ success: true });
    const query = new MySqlDialect().sqlToQuery(mocks.where.mock.calls[0][0]);
    expect(query.sql).toContain("`farm_records`.`id` = ?");
    expect(query.sql).toContain("`farm_records`.`ownerUserId` = ?");
    expect(query.params).toEqual([73, userId]);
  });

  it("rejeita campos de proprietário enviados pelo cliente e não acessa o banco", async () => {
    await expect(makeCaller().create({
      recordType: "field", title: "Talhão", details: {}, ownerUserId: "attacker", ownerOpenId: "legacy",
    } as never)).rejects.toThrow();
    await expect(makeCaller().update({
      id: 73, title: "Alteração indevida", details: {}, ownerUserId: "attacker", recordType: "finance",
    } as never)).rejects.toThrow();
    expect(getDb).not.toHaveBeenCalled();
  });

  it("nega acesso a chamadas sem sessão e não consulta o banco", async () => {
    await expect(makeCaller(null).list()).rejects.toThrow();
    expect(getDb).not.toHaveBeenCalled();
  });
});
