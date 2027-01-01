export const emailPasswordOptions = {
  enabled: true,
  disableSignUp: true,
  minPasswordLength: 12,
  maxPasswordLength: 128,
} as const;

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
