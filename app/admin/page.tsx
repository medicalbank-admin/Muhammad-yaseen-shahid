"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      router.replace("/admin/dashboard"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  return <main className="admin-login-shell"><Link className="admin-back" href="/">← Return to the public website</Link><section className="admin-login-card"><div className="admin-monogram"><img src="/author-logo.svg" alt="Muhammad Yaseen Shahid logo" /></div><span className="admin-kicker">PRIVATE AUTHOR ACCESS</span><h1>Welcome <em>back.</em></h1><p>This area is reserved for the author and authorised administrators.</p><form onSubmit={submit}><label htmlFor="admin-password">Administrator password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/><button disabled={busy}>{busy ? "Verifying…" : "Enter dashboard"} <span>→</span></button></form>{error && <div className="admin-error" role="alert">{error}</div>}<small>Protected access · Secure server session</small></section></main>;
}