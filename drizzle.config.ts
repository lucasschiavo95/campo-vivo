import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run drizzle commands");
}

const databaseUrl = new URL(connectionString);
if (databaseUrl.protocol !== "mysql:") {
  throw new Error("DATABASE_URL must use the mysql:// protocol");
}

const database = decodeURIComponent(databaseUrl.pathname.replace(/^\/+/, ""));
if (!database) {
  throw new Error("DATABASE_URL must include a database name");
}

const sslCa = (process.env.DB_SSL_CA ?? "").replace(/\\n/g, "\n");
const ssl = process.env.NODE_ENV === "production" || sslCa
  ? {
      ...(sslCa ? { ca: sslCa } : {}),
      rejectUnauthorized: true,
      verifyIdentity: true,
    }
  : undefined;

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: databaseUrl.hostname,
    port: databaseUrl.port ? Number(databaseUrl.port) : 3306,
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database,
    ...(ssl ? { ssl } : {}),
  },
});
