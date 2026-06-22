"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import type { Flashcard } from "@/lib/types";

export function FlashcardDeck({ flashcards }: { flashcards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (flashcards.length === 0) {
    return <p className="text-sm text-muted">No flashcards available.</p>;
  }

  const card = flashcards[index];

  function go(delta: number) {
    setFlipped(false);
    setIndex((prev) => (prev + delta + flashcards.length) % flashcards.length);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="label-eyebrow">
          Card {index + 1} of {flashcards.length}
        </p>
        <button
          onClick={() => setFlipped((f) => !f)}
          className="flex items-center gap-1.5 text-xs font-mono text-muted transition-colors hover:text-highlight"
        >
          <RotateCw size={13} />
          Flip
        </button>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="group mt-3 flex min-h-[220px] w-full items-center justify-center rounded-xl border border-border bg-surface-raised p-8 text-center transition-colors hover:border-border-light"
        style={{ perspective: "1000px" }}
      >
        <div>
          <p className="label-eyebrow mb-3">
            {flipped ? "Answer" : "Question"}
          </p>
          <p className="font-display text-lg leading-relaxed text-paper">
            {flipped ? card.answer : card.question}
          </p>
        </div>
      </button>

      <div className="mt-4 flex items-center justify-between">
        <button onClick={() => go(-1)} className="btn-secondary text-sm">
          <ChevronLeft size={16} />
          Previous
        </button>
        <div className="flex gap-1.5">
          {flashcards.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                i === index ? "bg-highlight" : "bg-border-light"
              }`}
            />
          ))}
        </div>
        <button onClick={() => go(1)} className="btn-secondary text-sm">
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
