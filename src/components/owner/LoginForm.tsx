"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react";

export function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, remember }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Couldn't sign in. Please try again.");
        setLoading(false);
        return;
      }
      window.location.assign("/owner/dashboard");
    } catch {
      setError("No connection. Check your internet and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="owner-username" className="block text-sm font-semibold text-slate-200 mb-2">
          Username
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden />
          <input
            id="owner-username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-grey-500 bg-navy-900 pl-10 pr-4 py-3.5 text-base text-white placeholder-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            placeholder="Enter username"
          />
        </div>
      </div>

      <div>
        <label htmlFor="owner-password" className="block text-sm font-semibold text-slate-200 mb-2">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden />
          <input
            id="owner-password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-grey-500 bg-navy-900 pl-10 pr-12 py-3.5 text-base text-white placeholder-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            placeholder="Enter password"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-white"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-300 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="w-4 h-4 accent-electric-500"
        />
        Keep me signed in on this device for 30 days
      </label>

      {error && (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-electric-500 py-3.5 text-base font-bold text-black hover:bg-electric-400 disabled:opacity-60"
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
