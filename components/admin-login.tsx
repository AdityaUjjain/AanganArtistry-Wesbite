"use client";

import Image from "next/image";
import type { Route } from "next";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function AdminLogin() {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.error || "Unable to sign in.");
        return;
      }
      const next = search.get("next");
      router.replace((next?.startsWith("/admin") ? next : "/admin") as Route);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <Image src="/assets/logo.png" alt="Aangan Artistry" width={80} height={80} priority />
        <p className="kicker">Secure studio access</p><h1>Welcome back.</h1><p>Sign in to manage the Aangan Artistry catalogue.</p>
        <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={loading} type="submit">{loading ? "Signing in..." : <>Sign in <ArrowRight /></>}</button>
        <small><LockKeyhole /> Protected with secure HTTP-only sessions</small>
      </form>
    </main>
  );
}
