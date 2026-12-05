import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { roleProfiles } from "@/lib/permissions";
import { editMfa, saveDensity, selectRole } from "@/lib/session-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Profile() {
  const { user } = useAuth();
  const [secret, setSecret] = useState("");
  const [recoveryCodes,setRecoveryCodes]=useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function apply(action) {
    setBusy(true);
    setStatus("");
    try { await action(); }
    catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  if (!user) return null;
  return <section className="grid max-w-xl gap-5">
    <h1 className="text-xl font-semibold">Profil ve güvenlik</h1>
    <p>{user.full_name} · {user.email}</p>
    <label>Çalışma alanı
      <select className="block rounded border bg-background p-2" disabled={busy} value={user.role} onChange={e => {
        const role = e.target.value;
        void apply(async () => {
          await selectRole({data:{role}});
          window.location.assign("/");
        });
      }}>{user.roles.map(role => <option key={role} value={role}>{roleProfiles[role].label}</option>)}</select>
    </label>
    <label>Ekran yoğunluğu
      <select className="block rounded border bg-background p-2" disabled={busy} value={user.density} onChange={e => {
        const density = e.target.value;
        void apply(async () => { await saveDensity({data:density}); window.location.reload(); });
      }}><option value="comfortable">Rahat</option><option value="compact">Yoğun</option></select>
    </label>
    {recoveryCodes.length>0?<section className="grid gap-3 border-t pt-4">
      <h2 className="font-semibold">Tek kullanımlık kurtarma kodları</h2>
      <p>Kodları şimdi güvenli bir yerde saklayın. Tam metin yalnız bu ekranda gösterilir.</p>
      <ul className="grid gap-1 font-mono">{recoveryCodes.map(code=><li key={code}>{code}</li>)}</ul>
      <Button onClick={()=>window.location.assign("/login")}>Kayıt tamam, girişe dön</Button>
    </section>:<form className="grid gap-3 border-t pt-4" onSubmit={e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const action = user.mfa_enabled ? (e.nativeEvent.submitter?.value??"disable") : secret ? "enable" : "begin";
      void apply(async () => {
        const result = await editMfa({data:{action,password:form.get("password"),code:form.get("code") || undefined}});
        if (result.secret) setSecret(result.secret);
        else if (result.recovery_codes?.length) { setSecret(""); setRecoveryCodes(result.recovery_codes); }
        else window.location.assign("/login");
      });
    }}>
      <h2 className="font-semibold">İki aşamalı doğrulama</h2>
      <label>Geçerli parola<Input name="password" type="password" required autoComplete="current-password" /></label>
      {secret && <p>Doğrulama uygulamanıza bu anahtarı ekleyin. <code className="break-all">{secret}</code></p>}
      {(secret || user.mfa_enabled) && <label>Doğrulama kodu<Input name="code" required pattern="[0-9]{6}" inputMode="numeric" /></label>}
      {user.mfa_enabled&&<Button disabled={busy} type="submit" value="rotate">Kurtarma kodlarını yenile</Button>}
      <Button disabled={busy} type="submit" value="disable">{user.mfa_enabled ? "MFA’yı kaldır" : secret ? "MFA’yı etkinleştir" : "Kurulum anahtarı oluştur"}</Button>
    </form>}
    {status && <p role="alert">{status}</p>}
  </section>;
}
