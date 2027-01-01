import { isResendConfigured } from "./email";

export function isSignUpEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.ENABLE_SIGN_UP?.trim().toLowerCase() === "true" && isResendConfigured(env);
}

export function buildEmailPasswordOptions(env: NodeJS.ProcessEnv = process.env) {
  return {
    enabled: true,
    disableSignUp: !isSignUpEnabled(env),
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 30 * 60,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  } as const;
}

export function parseAllowedHosts(raw = ""): string[] {
  return [...new Set(raw.split(",").map((host) => host.trim()).filter(Boolean))];
}

export function buildBaseUrl(url: string, allowedHosts: string[]): string | {
  allowedHosts: string[];
  protocol: "auto";
  fallback: string;
} {
  if (allowedHosts.length === 0) return url;
  return {
    allowedHosts,
    protocol: "auto",
    fallback: url,
  };
}

export function cookieAttributes(baseUrl: string) {
  const secure = new URL(baseUrl).protocol === "https:";
  return {
    sameSite: secure ? "none" as const : "lax" as const,
    secure,
    httpOnly: true,
  };
}
