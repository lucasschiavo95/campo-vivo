import { useState, type FormEvent } from "react";
import { ArrowLeft, Leaf, Mail, Sprout } from "lucide-react";
import { Link } from "wouter";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) {
        setError(result.error.status === 503
          ? "O envio de email ainda não está configurado neste ambiente. A solicitação não foi enviada."
          : "Não foi possível solicitar a redefinição agora. Tente novamente mais tarde.");
        return;
      }
      setSent(true);
    } catch {
      setError("Não foi possível solicitar a redefinição agora. Confira sua conexão e tente novamente.");
    } finally {
      setPending(false);
    }
  };

  return <div className="auth-screen"><main className="auth-card">
    <div className="brand"><div className="brand-mark"><Sprout size={22} strokeWidth={2.1} /></div><div><strong>campo vivo</strong><span>GESTÃO RURAL</span></div></div>
    <div className="auth-mark"><Mail size={22} /></div>
    <h1>Recuperar acesso</h1>
    {sent ? <div className="auth-flow-message" role="status" aria-live="polite">
      <p>Se houver uma conta associada a esse endereço, enviaremos um link para redefinir a senha.</p>
      <p>Confira também a pasta de spam. O link só funciona por tempo limitado.</p>
    </div> : <>
      <p>Informe o email da sua conta. O envio depende de o Resend estar configurado no servidor.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="form-label">Email<input type="email" name="email" autoComplete="email" required maxLength={320} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-flow-submit" type="submit" disabled={pending || !email.trim()}>{pending ? "Solicitando…" : "Enviar link de recuperação"}</button>
      </form>
    </>}
    <Link className="auth-back-link" to="/"><ArrowLeft size={14} /> Voltar ao login</Link>
    <span className="auth-footnote"><Leaf size={12} /> Campo Vivo · Gestão Rural</span>
  </main></div>;
}
