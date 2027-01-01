import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { authAccounts, authSessions, authUsers, authVerifications } from "../../drizzle/schema";
import { getDb } from "../db";
import { buildBaseUrl, cookieAttributes, emailPasswordOptions, parseAllowedHosts } from "./authConfig";

function createAuth(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, secret: string, baseUrl: string) {
  const hosts = parseAllowedHosts(process.env.BETTER_AUTH_ALLOWED_HOSTS);
  if (hosts.length > 0) hosts.push(new URL(baseUrl).host);
  const resolvedBaseUrl = buildBaseUrl(baseUrl, [...new Set(hosts)]);

  return betterAuth({
    appName: "Campo Vivo",
    baseURL: resolvedBaseUrl,
    secret,
    database: drizzleAdapter(db, {
      provider: "mysql",
      schema: {
        user: authUsers,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: false,
        },
      },
    },
    emailAndPassword: emailPasswordOptions,
    advanced: {
      defaultCookieAttributes: cookieAttributes(baseUrl),
    },
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;
export type AuthenticatedUser = AuthInstance["$Infer"]["Session"]["user"] & { role: string };

let authInstance: AuthInstance | null = null;

export async function getAuth(): Promise<AuthInstance | null> {
  if (authInstance) return authInstance;

  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  const baseUrl = process.env.BETTER_AUTH_URL?.trim();
  const db = await getDb();
  if (!db || !secret || secret.length < 32 || !baseUrl) return null;

  let parsedBase: URL;
  try {
    parsedBase = new URL(baseUrl);
  } catch {
    return null;
  }
  if ((parsedBase.protocol !== "http:" && parsedBase.protocol !== "https:") || parsedBase.username || parsedBase.password) return null;

  authInstance = createAuth(db, secret, baseUrl);
  return authInstance;
}
