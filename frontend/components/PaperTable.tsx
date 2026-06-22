import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import type { Paper } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PaperTable({ papers }: { papers: Paper[] }) {
  if (papers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-raised text-muted">
          <FileText size={20} strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm font-medium text-paper">No papers yet</p>
          <p className="mt-1 text-sm text-muted">
            Upload your first PDF to get a summary, flashcards, and a quiz.
          </p>
        </div>
        <Link href="/upload" className="btn-primary mt-1 text-sm">
          Upload a paper
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-raised">
            <th className="label-eyebrow px-5 py-3 font-medium">Title</th>
            <th className="label-eyebrow px-5 py-3 font-medium">Uploaded</th>
            <th className="label-eyebrow px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {papers.map((paper) => (
            <tr
              key={paper.id}
              className="border-b border-border last:border-b-0 transition-colors hover:bg-surface-hover"
            >
              <td className="max-w-xs truncate px-5 py-3.5 font-medium text-paper">
                {paper.title}
              </td>
              <td className="px-5 py-3.5 font-mono text-xs text-muted">
                {formatDate(paper.upload_date)}
              </td>
              <td className="px-5 py-3.5">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                    paper.has_analysis
                      ? "bg-teal/12 text-teal"
                      : "bg-surface-raised text-muted"
                  }`}
                >
                  {paper.has_analysis ? "Analyzed" : "Not analyzed"}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right">
                <Link
                  href={`/papers/${paper.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-highlight hover:underline"
                >
                  View
                  <ArrowRight size={13} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
