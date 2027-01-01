import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { authUsers } from "../drizzle/schema";
import { getDb } from "./db";
import { createAuth, type AuthDatabase } from "./_core/auth";
import type { AuthEmailMessage } from "./_core/email";

const isolatedEnvironment = process.env.MANUS_WEBDEV_TEST_ACTIVE === "1";
const appOrigin = "http://localhost:3000";

describe.skipIf(!isolatedEnvironment)("fluxos de email Better Auth com mailer falso", () => {
  it("verifica o email e redefine a senha pelos endpoints reais sem chamar o Resend", async () => {
    const db = await getDb() as AuthDatabase | null;
    if (!db) throw new Error("Este teste exige o MySQL isolado do manus-webdev-test.");

    const sent: AuthEmailMessage[] = [];
    const fakeMailer = async (message: AuthEmailMessage) => { sent.push(message); };
    const env = {
      ...process.env,
      ENABLE_SIGN_UP: "true",
      RESEND_API_KEY: "fake-resend-key-never-used",
      EMAIL_FROM: "Campo Vivo <teste@notifications.example.test>",
      BETTER_AUTH_ALLOWED_HOSTS: "",
    };
    const auth = createAuth(db, "test-secret-for-better-auth-flows-0123456789", appOrigin, {
      env,
      sendEmail: fakeMailer,
    });
    const email = `auth-flow-${crypto.randomUUID()}@example.test`;
    const initialPassword = "SenhaInicialLonga123!";
    const newPassword = "NovaSenhaSegura456!";

    const post = (path: string, body: unknown) => auth.handler(new Request(`${appOrigin}/api/auth/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }));
    const linkFrom = (message: AuthEmailMessage) => {
      const link = message.text.match(/https?:\/\/[^\s]+/)?.[0];
      if (!link) throw new Error("O mailer falso não recebeu um link de ação.");
      return link;
    };

    const signUp = await post("sign-up/email", {
      name: "Conta de Teste",
      email,
      password: initialPassword,
      callbackURL: "/",
    });
    expect(signUp.ok).toBe(true);
    const verificationMail = sent.find((message) => message.subject.includes("Confirme seu email"));
    expect(verificationMail?.to).toBe(email);
    expect(verificationMail?.text).toContain("http://localhost:3000/api/auth/verify-email");

    const verificationResult = await auth.handler(new Request(linkFrom(verificationMail!)));
    expect(verificationResult.status).toBeLessThan(400);
    const [verifiedUser] = await db.select({ emailVerified: authUsers.emailVerified })
      .from(authUsers).where(eq(authUsers.email, email));
    expect(verifiedUser?.emailVerified).toBe(true);

    const resetRequest = await post("request-password-reset", {
      email,
      redirectTo: `${appOrigin}/reset-password`,
    });
    expect(resetRequest.ok).toBe(true);
    const resetMail = sent.find((message) => message.subject.includes("Redefina sua senha"));
    expect(resetMail?.to).toBe(email);

    const landing = await auth.handler(new Request(linkFrom(resetMail!)));
    expect(landing.status).toBeGreaterThanOrEqual(300);
    expect(landing.status).toBeLessThan(400);
    const location = landing.headers.get("location");
    expect(location).toBeTruthy();
    const resetToken = new URL(location!, appOrigin).searchParams.get("token");
    expect(resetToken).toBeTruthy();

    const reset = await post("reset-password", { token: resetToken, newPassword });
    expect(reset.ok).toBe(true);

    const oldPasswordSignIn = await post("sign-in/email", { email, password: initialPassword });
    expect(oldPasswordSignIn.ok).toBe(false);
    const newPasswordSignIn = await post("sign-in/email", { email, password: newPassword });
    expect(newPasswordSignIn.ok).toBe(true);
  });
});
