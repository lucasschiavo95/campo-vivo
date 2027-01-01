import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { authAccounts, authSessions, authUsers, authVerifications } from "../../drizzle/schema";
import { getDb } from "../db";
import { buildBaseUrl, buildEmailPasswordOptions, cookieAttributes, parseAllowedHosts } from "./authConfig";
import { buildAuthEmail, createResendMailer, isResendConfigured, type AuthEmailSender } from "./email";

export type AuthDatabase = NonNullable<Awaited<ReturnType<typeof getDb>>>;
export type AuthDependencies = {
  env?: NodeJS.ProcessEnv;
  sendEmail?: AuthEmailSender;
};

export function createAuth(db: AuthDatabase, secret: string, baseUrl: string, dependencies: AuthDependencies = {}) {
  const env = dependencies.env ?? process.env;
  const sendEmail = dependencies.sendEmail ?? createResendMailer(env);
  const hosts = parseAllowedHosts(env.BETTER_AUTH_ALLOWED_HOSTS);
  if (hosts.length > 0) hosts.push(new URL(baseUrl).host);
  const resolvedBaseUrl = buildBaseUrl(baseUrl, [...new Set(hosts)]);

  const dispatchAuthEmail = (message: ReturnType<typeof buildAuthEmail>, purpose: string) => {
    if (!isResendConfigured(env)) throw new Error("EMAIL_PROVIDER_NOT_CONFIGURED");
    void sendEmail(message).catch((error: unknown) => {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      console.error(`[Auth email] ${purpose} delivery failed (${errorName})`);
    });
  };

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
    emailAndPassword: {
      ...buildEmailPasswordOptions(env),
      sendResetPassword: async ({ user, url }) => {
        dispatchAuthEmail(buildAuthEmail("password-reset", user.email, url), "password-reset");
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        dispatchAuthEmail(buildAuthEmail("verification", user.email, url), "verification");
      },
    },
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
