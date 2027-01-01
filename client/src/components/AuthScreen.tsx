import { useState, type FormEvent } from "react";
import { Leaf, Sprout } from "lucide-react";
import { Link } from "wouter";

export type AuthScreenState = {
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
};

export default function AuthScreen({ auth }: { auth: AuthScreenState }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await auth.signIn(email.trim(), password);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível entrar. Verifique seus dados e tente novamente.");
    } finally {
      setPending(false);
    }
  };

  return <div className="auth-screen"><div className="auth-card">
    <div className="brand"><div className="brand-mark"><Sprout size={22} strokeWidth={2.1} /></div><div><strong>campo vivo</strong><span>GESTÃO RURAL</span></div></div>
    <div className="auth-mark"><Leaf size={22} /></div>
    <h1>{auth.loading ? "Verificando sua conta…" : "Entre para acessar sua fazenda"}</h1>
    {auth.loading ? <p>Aguarde um instante.</p> : <>
      <p>Entre com o email e a senha da sua conta. Seus registros permanecem privados e vinculados a ela.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="form-label">Email<input type="email" name="email" autoComplete="username" required maxLength={320} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="form-label">Senha<input type="password" name="password" autoComplete="current-password" required minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-login" type="submit" disabled={pending || !email.trim() || !password}>{pending ? "Entrando…" : "Entrar"}</button>
      </form>
      <div className="auth-links"><Link className="auth-link" to="/forgot-password">Esqueceu sua senha?</Link></div>
      <p className="auth-signup-note">O cadastro está desativado até a configuração do Resend e a liberação explícita no servidor.</p>
    </>}
    <span className="auth-footnote">Acesso restrito à conta autenticada · dados salvos no MySQL</span>
  </div></div>;
}
