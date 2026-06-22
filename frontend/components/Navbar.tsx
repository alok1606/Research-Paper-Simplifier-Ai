"use client";

import Link from "next/link";
import { BookMarked } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function Navbar() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-highlight/15 text-highlight transition-colors group-hover:bg-highlight/25">
            <BookMarked size={18} strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Paper<span className="text-highlight">Simplify</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          {!isLoading && (
            <>
              {isAuthenticated ? (
                <Link href="/dashboard" className="btn-primary text-sm">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-paper"
                  >
                    Log in
                  </Link>
                  <Link href="/register" className="btn-primary text-sm">
                    Get started
                  </Link>
                </>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
