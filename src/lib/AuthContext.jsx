import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { getSession, signOut } from "./session-fns.js";

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => ({ user: await getSession() }),
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const query = useQuery({ ...authQuery, enabled: typeof window !== "undefined" });
  const user = query.data?.user ?? null;
  const value = useMemo(() => ({
    user, isAuthenticated: Boolean(user), isLoadingAuth: query.isPending,
    logout: async () => {
      await signOut();
      queryClient.clear();
      window.location.assign("/login");
    },
  }), [queryClient, query.isPending, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider gerekli.");
  return ctx;
}
