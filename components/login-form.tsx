"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true); setError("");
    try {
      const response = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) { setError(data.message ?? "Login failed."); return; }
      router.push("/users"); router.refresh();
    } catch { setError("Unable to login right now."); }
    finally { setIsSubmitting(false); }
  }
  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-2"><label className="block text-sm font-medium text-slate-700" htmlFor="username">Username</label><input id="username" name="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 transition focus:border-teal-600" placeholder="Enter username" /></div>
      <div className="space-y-2"><label className="block text-sm font-medium text-slate-700" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 transition focus:border-teal-600" placeholder="Enter password" /></div>
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-4 py-3 font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70">{isSubmitting ? "Logging in..." : "Login"}</button>
    </form>
  );
}
