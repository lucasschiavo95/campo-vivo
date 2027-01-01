import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { farmRecordsRouter } from "./farmRecords";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user),
  }),
  farmRecords: farmRecordsRouter,
});

export type AppRouter = typeof appRouter;
