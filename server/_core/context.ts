import { fromNodeHeaders } from "better-auth/node";
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { getAuth, type AuthenticatedUser } from "./auth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: AuthenticatedUser | null;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  let user: AuthenticatedUser | null = null;
  try {
    const auth = await getAuth();
    if (auth) {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(opts.req.headers) });
      if (session?.user) user = session.user as AuthenticatedUser;
    }
  } catch {
    // Public procedures remain available when auth or its tables are not configured.
    user = null;
  }

  return { req: opts.req, res: opts.res, user };
}
