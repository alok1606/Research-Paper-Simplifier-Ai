"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileStack, BrainCircuit, NotebookPen, ListChecks, Plus, AlertCircle } from "lucide-react";
import { getDashboard } from "@/lib/api";
import { ApiError } from "@/lib/auth-context";
import { useAuth } from "@/lib/auth-context";
import type { DashboardStats } from "@/lib/types";
import { StatCard } from "@/components/StatCard";
import { PaperTable } from "@/components/PaperTable";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getDashboard()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load dashboard.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="label-eyebrow">Dashboard</p>
          <h1 className="mt-1 font-display text-2xl font-semibold">
            Welcome back{firstName ? `, ${firstName}` : ""}
          </h1>
        </div>
        <Link href="/upload" className="btn-primary text-sm">
          <Plus size={16} />
          Upload paper
        </Link>
      </div>

      {isLoading && (
        <div className="py-16">
          <LoadingSpinner label="Loading your stats..." />
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {stats && (
        <>
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Papers uploaded" value={stats.total_papers} icon={FileStack} />
            <StatCard label="Analyses run" value={stats.total_analyses} icon={BrainCircuit} accent="teal" />
            <StatCard label="Flashcards made" value={stats.total_flashcards} icon={NotebookPen} />
            <StatCard label="Quiz questions" value={stats.total_quizzes} icon={ListChecks} accent="teal" />
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Recent papers</h2>
              <Link href="/papers" className="text-sm font-medium text-highlight hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4">
              <PaperTable papers={stats.recent_papers} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
