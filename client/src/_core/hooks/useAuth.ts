import { authClient } from "@/lib/auth-client";
import { useCallback } from "react";

export function useAuth() {
  const sessionQuery = authClient.useSession();

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authClient.signIn.email({ email, password });
    if (result.error) throw new Error(result.error.message || "Não foi possível entrar.");
    await sessionQuery.refetch();
  }, [sessionQuery]);

  const logout = useCallback(async () => {
    const result = await authClient.signOut();
    if (result.error) throw new Error(result.error.message || "Não foi possível sair da conta.");
    await sessionQuery.refetch();
  }, [sessionQuery]);

  return {
    user: sessionQuery.data?.user ?? null,
    loading: sessionQuery.isPending,
    error: sessionQuery.error ?? null,
    isAuthenticated: Boolean(sessionQuery.data?.user),
    signIn,
    logout,
    refresh: sessionQuery.refetch,
  };
}
