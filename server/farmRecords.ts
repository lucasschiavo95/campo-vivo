import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { farmRecordTypes } from "@shared/farm";
import { farmRecords } from "../drizzle/schema";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const recordType = z.enum(farmRecordTypes);
const detailsSchema = z.record(z.string().min(1).max(48), z.string().max(500)).default({});

export const farmRecordsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("O banco de dados da fazenda não está disponível.");
    return db
      .select({
        id: farmRecords.id,
        recordType: farmRecords.recordType,
        title: farmRecords.title,
        details: farmRecords.details,
        createdAt: farmRecords.createdAt,
        updatedAt: farmRecords.updatedAt,
      })
      .from(farmRecords)
      .where(eq(farmRecords.ownerUserId, ctx.user.id))
      .orderBy(desc(farmRecords.createdAt), desc(farmRecords.id));
  }),
  create: protectedProcedure
    .input(z.object({ recordType, title: z.string().trim().min(1).max(200), details: detailsSchema }).strict())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("O banco de dados da fazenda não está disponível.");
      await db.insert(farmRecords).values({
        ownerUserId: ctx.user.id,
        recordType: input.recordType,
        title: input.title,
        details: input.details,
      });
      return { success: true } as const;
    }),
  update: protectedProcedure
    .input(z.object({ id: z.number().int().positive(), title: z.string().trim().min(1).max(200), details: detailsSchema }).strict())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("O banco de dados da fazenda não está disponível.");
      await db.update(farmRecords)
        .set({ title: input.title, details: input.details })
        .where(and(eq(farmRecords.id, input.id), eq(farmRecords.ownerUserId, ctx.user.id)));
      return { success: true } as const;
    }),
  remove: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }).strict())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("O banco de dados da fazenda não está disponível.");
      await db.delete(farmRecords)
        .where(and(eq(farmRecords.id, input.id), eq(farmRecords.ownerUserId, ctx.user.id)));
      return { success: true } as const;
    }),
});
