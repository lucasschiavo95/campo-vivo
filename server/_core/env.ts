// Runtime configuration; authentication uses BETTER_AUTH_* directly in auth.ts.
export const ENV = {
  get databaseUrl() { return process.env.DATABASE_URL ?? ""; },
  get databaseSslCa() { return process.env.DB_SSL_CA ?? ""; },
  get isProduction() { return process.env.NODE_ENV === "production"; },
  // Existing service integrations remain until replacement providers are selected.
  get forgeApiUrl() { return process.env.MANUS_API_URL ?? ""; },
  get forgeApiKey() { return process.env.MANUS_API_KEY ?? ""; },
};
