import { beforeEach, describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";

vi.mock("./db", () => ({ getDb: vi.fn() }));

import { farmRecordsRouter } from "./farmRecords";
import { getDb } from "./db";

const ownerOpenId = "account-owner-42";

function makeCaller() {
  return farmRecordsRouter.createCaller({
    user: { openId: ownerOpenId },
  } as never);
}

describe("farmRecords.update", () => {
  const where = vi.fn();
  const set = vi.fn();
  const update = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    where.mockResolvedValue(undefined);
    set.mockReturnValue({ where });
    update.mockReturnValue({ set });
    vi.mocked(getDb).mockResolvedValue({ update } as never);
  });

  it("atualiza somente título e detalhes restringindo id e proprietário à sessão", async () => {
    const details = { amount: "1250", type: "Despesa" };
    await expect(makeCaller().update({ id: 73, title: "Adubo revisado", details }))
      .resolves.toEqual({ success: true });

    expect(update).toHaveBeenCalledTimes(1);
    expect(set).toHaveBeenCalledWith({ title: "Adubo revisado", details });
    expect(set.mock.calls[0][0]).not.toHaveProperty("recordType");
    expect(where).toHaveBeenCalledTimes(1);

    const query = new MySqlDialect().sqlToQuery(where.mock.calls[0][0]);
    expect(query.sql).toContain("`farm_records`.`id` = ?");
    expect(query.sql).toContain("`farm_records`.`ownerOpenId` = ?");
    expect(query.params).toEqual([73, ownerOpenId]);
  });

  it("rejeita tentativa do cliente de trocar categoria ou proprietário", async () => {
    await expect(makeCaller().update({
      id: 73,
      title: "Alteração indevida",
      details: {},
      recordType: "finance",
      ownerOpenId: "another-account",
    } as never)).rejects.toThrow();

    expect(getDb).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});
