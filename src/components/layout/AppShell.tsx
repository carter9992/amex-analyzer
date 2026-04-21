import Link from "next/link";
import { ReactNode } from "react";
import { LogoutButton } from "./LogoutButton";
import { COPY } from "@/lib/copy";

export function AppShell({
  email,
  children,
}: {
  email?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-ink-900" />
            <div className="text-sm font-semibold">{COPY.brand}</div>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-ink-600">
            <Link href="/dashboard" className="hover:text-ink-900">
              Dashboard
            </Link>
            <Link href="/upload" className="hover:text-ink-900">
              Upload
            </Link>
            <Link href="/settings" className="hover:text-ink-900">
              Settings
            </Link>
            {email && (
              <>
                <span className="hidden text-ink-400 md:inline">·</span>
                <span className="hidden text-ink-500 md:inline">{email}</span>
                <LogoutButton />
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-6 text-xs text-ink-400">
        {COPY.disclaimer}
      </footer>
    </div>
  );
}
