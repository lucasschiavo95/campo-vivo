import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Check, KeyRound, Leaf, Sprout } from "lucide-react";
import { Link } from "wouter";
import { authClient } from "@/lib/auth-client";

export default function ResetPasswordPage() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", "/reset-password");
  }, [token]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("O link está ausente ou inválido. Solicite uma nova redefinição.");
      return;
    }
    if (password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setError("A senha deve ter entre 12 e 128 caracteres.");
      return;
    }

    setPending(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) {
        setError("Este link é inválido ou expirou. Solicite um novo link de recuperação.");
        return;
      }
      setComplete(true);
      setPassword("");
      setConfirmation("");
    } catch {
      setError("Não foi possível redefinir a senha. Solicite um novo link e tente novamente.");
    } finally {
      setPending(false);
    }
  };

  return <div className="auth-screen"><main className="auth-card">
    <div className="brand"><div className="brand-mark"><Sprout size={22} strokeWidth={2.1} /></div><div><strong>campo vivo</strong><span>GESTÃO RURAL</span></div></div>
    <div className="auth-mark">{complete ? <Check size={22} /> : <KeyRound size={22} />}</div>
    <h1>{complete ? "Senha atualizada" : "Criar nova senha"}</h1>
    {complete ? <div className="auth-flow-message" role="status" aria-live="polite">
      <p>Sua senha foi redefinida. Entre novamente usando a nova senha.</p>
    </div> : !token ? <div className="auth-flow-message" role="alert">
      <p>Não encontramos um token válido neste link. Solicite uma nova redefinição.</p>
    </div> : <>
      <p>Escolha uma senha nova com 12 a 128 caracteres. O token é usado apenas nesta sessão e removido da barra de endereço.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="form-label">Nova senha<input type="password" name="new-password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <label className="form-label">Confirme a nova senha<input type="password" name="confirm-password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-flow-submit" type="submit" disabled={pending || !password || !confirmation}>{pending ? "Atualizando…" : "Redefinir senha"}</button>
      </form>
    </>}
    {complete ? <Link className="auth-back-link" to="/">Ir para o login</Link> : <Link className="auth-back-link" to="/forgot-password"><ArrowLeft size={14} /> Solicitar outro link</Link>}
    <span className="auth-footnote"><Leaf size={12} /> Campo Vivo · Gestão Rural</span>
  </main></div>;
}
