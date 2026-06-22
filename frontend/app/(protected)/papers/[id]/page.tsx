"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Wand2,
  AlertCircle,
  FileText,
  NotebookPen,
  ListChecks,
  Sparkles,
  Lightbulb,
  Microscope,
  ShieldAlert,
  Telescope,
  PenLine,
} from "lucide-react";
import {
  getPaper,
  getAnalysis,
  getFlashcards,
  getQuiz,
  analyzePaper,
} from "@/lib/api";
import { ApiError } from "@/lib/auth-context";
import type { Analysis, Flashcard, PaperDetail, QuizQuestion } from "@/lib/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { QuizPlayer } from "@/components/QuizPlayer";

type Tab = "overview" | "flashcards" | "quiz";

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-highlight/12 text-highlight">
          <Icon size={14} strokeWidth={2} />
        </span>
        <h3 className="font-display text-base font-semibold">{title}</h3>
      </div>
      <div className="mt-3 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-highlight" />
          <span className="text-paper/90">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PaperAnalysisPage() {
  const params = useParams<{ id: string }>();
  const paperId = Number(params.id);

  const [paper, setPaper] = useState<PaperDetail | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);

  const [isLoadingPaper, setIsLoadingPaper] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  async function loadPaperAndResults() {
    setIsLoadingPaper(true);
    setError(null);
    try {
      const paperData = await getPaper(paperId);
      setPaper(paperData);

      if (paperData.has_analysis) {
        const [analysisData, flashcardsData, quizData] = await Promise.all([
          getAnalysis(paperId),
          getFlashcards(paperId),
          getQuiz(paperId),
        ]);
        setAnalysis(analysisData);
        setFlashcards(flashcardsData);
        setQuiz(quizData);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load this paper.");
    } finally {
      setIsLoadingPaper(false);
    }
  }

  useEffect(() => {
    if (Number.isFinite(paperId)) {
      loadPaperAndResults();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  async function handleAnalyze() {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzePaper(paperId);
      setAnalysis(result.analysis);
      setFlashcards(result.flashcards);
      setQuiz(result.quiz);
      setPaper((prev) => (prev ? { ...prev, has_analysis: true } : prev));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Analysis failed. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  if (isLoadingPaper) {
    return (
      <div className="py-16">
        <LoadingSpinner label="Loading paper..." />
      </div>
    );
  }

  if (error && !paper) {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!paper) return null;

  return (
    <div>
      <p className="label-eyebrow">Paper</p>
      <h1 className="mt-1 font-display text-2xl font-semibold leading-snug">
        {paper.title}
      </h1>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!analysis && (
        <div className="card mt-6 flex flex-col items-center gap-4 p-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-highlight/12 text-highlight">
            <Wand2 size={22} strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-medium text-paper">Ready to analyze</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Generate a summary, key concepts, flashcards, and a quiz from this
              paper&apos;s text.
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="btn-primary"
          >
            {isAnalyzing ? "Analyzing with Gemini..." : "Analyze paper"}
          </button>
        </div>
      )}

      {analysis && (
        <>
          <div className="mt-7 flex gap-1.5 border-b border-border">
            {[
              { key: "overview" as Tab, label: "Overview", icon: FileText },
              { key: "flashcards" as Tab, label: "Flashcards", icon: NotebookPen },
              { key: "quiz" as Tab, label: "Quiz", icon: ListChecks },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.key
                    ? "border-highlight text-highlight"
                    : "border-transparent text-muted hover:text-paper"
                }`}
              >
                <t.icon size={15} />
                {t.label}
              </button>
            ))}
            <div className="ml-auto flex items-center pb-2">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="text-xs font-medium text-muted transition-colors hover:text-highlight"
              >
                {isAnalyzing ? "Re-analyzing..." : "Re-analyze"}
              </button>
            </div>
          </div>

          <div className="mt-6">
            {tab === "overview" && (
              <div className="space-y-5">
                <Section icon={Sparkles} title="Summary">
                  <p>{analysis.summary}</p>
                </Section>

                <Section icon={Lightbulb} title="Beginner-friendly explanation">
                  <p>{analysis.easy_explanation}</p>
                </Section>

                <div className="grid gap-5 md:grid-cols-2">
                  <Section icon={PenLine} title="Key concepts">
                    <BulletList items={analysis.key_concepts} />
                  </Section>
                  <Section icon={Microscope} title="Important findings">
                    <BulletList items={analysis.important_findings} />
                  </Section>
                </div>

                <Section icon={FileText} title="Methodology">
                  <p>{analysis.methodology}</p>
                </Section>

                <div className="grid gap-5 md:grid-cols-2">
                  <Section icon={ShieldAlert} title="Limitations">
                    <BulletList items={analysis.limitations} />
                  </Section>
                  <Section icon={Telescope} title="Future scope">
                    <BulletList items={analysis.future_scope} />
                  </Section>
                </div>

                <Section icon={NotebookPen} title="Study notes">
                  <BulletList items={analysis.study_notes} />
                </Section>
              </div>
            )}

            {tab === "flashcards" && (
              <div className="card max-w-xl p-6">
                <FlashcardDeck flashcards={flashcards} />
              </div>
            )}

            {tab === "quiz" && (
              <div className="card max-w-xl p-6">
                <QuizPlayer quiz={quiz} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
