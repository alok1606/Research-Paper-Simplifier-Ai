import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  BrainCircuit,
  Layers,
  ListChecks,
  Lightbulb,
  NotebookPen,
  UploadCloud,
  Wand2,
  GraduationCap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Plain-English summary",
    description:
      "A 100-word summary that tells you what the paper actually says, no jargon required.",
  },
  {
    icon: GraduationCap,
    title: "Beginner-friendly explanation",
    description:
      "The same paper, explained the way a patient classmate would walk you through it.",
  },
  {
    icon: Layers,
    title: "Key concepts, isolated",
    description:
      "The core ideas pulled out and named, so you're not hunting for them across 20 pages.",
  },
  {
    icon: NotebookPen,
    title: "Flashcards, ready to drill",
    description: "Ten question-and-answer cards generated straight from the paper's content.",
  },
  {
    icon: ListChecks,
    title: "A quiz that checks you",
    description: "Ten multiple-choice questions to test whether it actually sank in.",
  },
  {
    icon: Lightbulb,
    title: "Findings, limits, and what's next",
    description:
      "Methodology, results, limitations, and future directions, separated and labeled.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: UploadCloud,
    title: "Upload the PDF",
    description: "Drop in any research paper. We extract the full text in seconds.",
  },
  {
    number: "02",
    icon: Wand2,
    title: "Click Analyze",
    description: "Gemini reads the paper and structures it into something studyable.",
  },
  {
    number: "03",
    icon: BrainCircuit,
    title: "Study, don't just read",
    description: "Review the summary, drill flashcards, and take the quiz to lock it in.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div>
            <p className="label-eyebrow mb-5">AI research assistant for students</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight md:text-5xl">
              Turn dense papers into{" "}
              <span className="highlight-mark">things you&apos;ll actually remember.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
              Upload any research paper and get a clear summary, key concepts,
              flashcards, and a quiz in under a minute. Built for students who
              read papers, not abstracts.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary">
                Get started free
                <ArrowRight size={16} />
              </Link>
              <Link href="#how-it-works" className="btn-secondary">
                See how it works
              </Link>
            </div>
          </div>

          {/* Signature element: an "annotated paper" card with a highlighter stroke turning into a flashcard */}
          <div className="relative">
            <div className="card relative overflow-hidden p-6">
              <p className="label-eyebrow mb-4">Original abstract</p>
              <p className="font-display text-sm leading-relaxed text-muted">
                We propose a network architecture based solely on{" "}
                <span className="highlight-mark text-paper">attention mechanisms</span>,
                dispensing with recurrence and convolutions entirely. Experiments
                on two machine translation tasks show these models to be{" "}
                <span className="highlight-mark text-paper">superior in quality</span>{" "}
                while requiring significantly less time to train.
              </p>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-highlight/15 text-highlight">
                  <Wand2 size={13} />
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <p className="label-eyebrow mb-3">Generated flashcard</p>
              <div className="rounded-lg border border-border bg-surface-raised p-4">
                <p className="text-xs font-medium text-highlight">Question</p>
                <p className="mt-1.5 text-sm text-paper">
                  What does the Transformer architecture remove compared to prior models?
                </p>
                <div className="mt-3 h-px bg-border" />
                <p className="mt-3 text-xs font-medium text-teal">Answer</p>
                <p className="mt-1.5 text-sm text-paper">
                  Recurrence and convolutions, relying on attention alone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-surface/40 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="label-eyebrow">What you get</p>
          <h2 className="mt-3 max-w-lg font-display text-2xl font-semibold leading-snug md:text-3xl">
            Everything you&apos;d normally extract by hand, generated in one pass.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-highlight/12 text-highlight">
                  <feature.icon size={17} strokeWidth={2} />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="label-eyebrow">The process</p>
          <h2 className="mt-3 font-display text-2xl font-semibold md:text-3xl">
            Three steps, one minute
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number}>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm text-highlight">{step.number}</span>
                  <span className="h-px flex-1 bg-border" />
                  <step.icon size={17} className="text-muted" strokeWidth={2} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border py-20">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">
            Stop re-reading the same paragraph.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Create a free account and analyze your first paper in the next two minutes.
          </p>
          <Link href="/register" className="btn-primary mt-6 inline-flex">
            Get started free
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-muted">
          <span>Built for hackathons, by students who skim too much.</span>
          <span className="font-mono">PaperSimplify</span>
        </div>
      </footer>
    </div>
  );
}
