import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { toNodeHandler } from "better-auth/node";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { getAuth } from "./auth";
import { isEmailDeliveryEndpoint, isResendConfigured } from "./email";
import { publicAppScript } from "./publicConfig";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Better Auth consumes the raw request stream; mount it before body parsers.
  app.all("/api/auth/*", async (req, res, next) => {
    try {
      if (isEmailDeliveryEndpoint(req.method, req.path) && !isResendConfigured()) {
        res.status(503).json({
          code: "EMAIL_PROVIDER_NOT_CONFIGURED",
          message: "O envio de email não está configurado neste ambiente.",
        });
        return;
      }

      const auth = await getAuth();
      if (!auth) {
        res.status(503).json({ error: "Autenticação indisponível: configure banco, segredo e URL pública." });
        return;
      }
      return toNodeHandler(auth)(req, res);
    } catch (error) {
      next(error);
    }
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/app-config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicAppScript());
  });
  app.use(
    "/api/trpc",
    createExpressMiddleware({ router: appRouter, createContext }),
  );

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch((error) => { console.error(error); process.exit(1); });
