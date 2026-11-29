import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="max-w-5xl mx-auto px-6 pt-6 flex items-center justify-between">
        <Link
          href="/"
          className="rounded-lg border border-garage-border px-4 py-2 font-data text-xs uppercase tracking-[0.2em] text-garage-muted hover:border-garage-accent hover:text-garage-accent transition-colors"
        >
          ← Home
        </Link>

        <form action="/api/admin/logout" method="post">
          <button
            type="submit"
            className="rounded-lg border border-garage-border px-4 py-2 font-data text-xs uppercase tracking-[0.2em] text-garage-muted hover:border-garage-accent hover:text-garage-accent transition-colors"
          >
            Log out
          </button>
        </form>
      </nav>

      {children}
    </>
  );
}
