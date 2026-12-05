import { useState } from "react";
import { LogIn } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { AuthLayout } from "./AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { safeReturnTo } from "@/lib/authReturnTo";
import { signIn } from "@/lib/session-fns";

export function LoginPage() {
  const login = useServerFn(signIn);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      await login({ data: { email: form.get("email"), password: form.get("password"), code: form.get("code") || undefined } });
      window.location.assign(safeReturnTo(new URLSearchParams(window.location.search)) || "/");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return <AuthLayout icon={LogIn} title="EFE ERP">
    <form className="grid gap-4" onSubmit={submit}>
      <label>E-posta<Input name="email" type="email" autoComplete="username" required /></label>
      <label>Parola<Input name="password" type="password" autoComplete="current-password" required /></label>
      <label>MFA veya kurtarma kodu (etkinse)<Input name="code" autoComplete="one-time-code" maxLength={27} autoCapitalize="characters" /></label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Giriş yapılıyor…" : "Giriş yap"}</Button>
    </form>
  </AuthLayout>;
}
