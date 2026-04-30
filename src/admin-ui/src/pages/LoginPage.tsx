import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useSessionStore } from "../store/useSessionStore";

export function LoginPage() {
  const token = useSessionStore((s) => s.token);
  const loading = useSessionStore((s) => s.loading);
  const login = useSessionStore((s) => s.login);
  const [email, setEmail] = useState("admin@local");
  const [password, setPassword] = useState("ChangeMe123!");
  const [error, setError] = useState<string | null>(null);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
    } catch {
      setError("Login failed. Check API server and credentials.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-6">
        <form onSubmit={onSubmit} className="w-full space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h1 className="text-2xl font-semibold">Admin Login</h1>
          <p className="text-sm text-slate-300">Sign in to manage devices, policies, and filtering settings.</p>
          {error ? <div className="rounded-md border border-rose-700 bg-rose-950 px-3 py-2 text-sm text-rose-200">{error}</div> : null}
          <label className="block space-y-1">
            <span className="text-sm text-slate-300">Email</span>
            <input
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-slate-300">Password</span>
            <input
              type="password"
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
