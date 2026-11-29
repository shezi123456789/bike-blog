"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError("Wrong password. Try again.");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-sm mx-auto px-6 py-24">
      <p className="font-data text-xs tracking-[0.3em] text-garage-accent uppercase mb-2">
        Restricted
      </p>
      <h1 className="font-display text-4xl font-bold uppercase mb-6">
        Admin Login
      </h1>

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        placeholder="Password"
        className="w-full rounded-lg border border-garage-border bg-garage-surface px-4 py-3 outline-none focus:border-garage-accent"
      />

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      <button
        onClick={handleLogin}
        disabled={loading || !password}
        className="mt-4 w-full rounded-lg bg-garage-accent px-4 py-3 font-semibold uppercase tracking-wider text-white disabled:opacity-50"
      >
        {loading ? "Checking..." : "Log in"}
      </button>

      <Link
        href="/"
        className="mt-6 inline-block text-sm text-garage-muted hover:text-garage-accent"
      >
        ← Back to Home
      </Link>
    </main>
  );
}
