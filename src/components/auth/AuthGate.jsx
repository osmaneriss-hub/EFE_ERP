import { redirect } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { canOpen } from "@/lib/permissions";
import { authQuery } from "@/lib/AuthContext";

const denied = "Bu çalışma alanında bu ekrana erişim yetkiniz yok.";

export async function requireSignedIn({ context, location }) {
  const { user } = await context.queryClient.ensureQueryData(authQuery);
  if (user) {
    if (!canOpen(user, location.pathname.replace(/\/$/, "") || "/")) throw new Error(denied);
    return { user };
  }
  throw redirect({ to: "/login", search: { returnTo: location.href }, reloadDocument: true });
}

export function AuthGateError({ error }) {
  if (error.message === denied) return <main className="m-6 space-y-3"><h1>Erişim kısıtlı</h1>
    <p>{denied}</p><a href="/" className="underline">Çalışma alanına dön</a></main>;
  return <DefaultCatchBoundary error={error} />;
}
