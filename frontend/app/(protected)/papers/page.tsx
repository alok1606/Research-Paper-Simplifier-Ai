"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, AlertCircle } from "lucide-react";
import { listPapers } from "@/lib/api";
import { ApiError } from "@/lib/auth-context";
import type { Paper } from "@/lib/types";
import { PaperTable } from "@/components/PaperTable";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function PapersPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listPapers()
      .then((data) => {
        if (!cancelled) setPapers(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load papers.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="label-eyebrow">Library</p>
          <h1 className="mt-1 font-display text-2xl font-semibold">My papers</h1>
        </div>
        <Link href="/upload" className="btn-primary text-sm">
          <Plus size={16} />
          Upload paper
        </Link>
      </div>

      {isLoading && (
        <div className="py-16">
          <LoadingSpinner label="Loading your papers..." />
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && (
        <div className="mt-7">
          <PaperTable papers={papers} />
        </div>
      )}
    </div>
  );
}
