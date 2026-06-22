"use client";

import { useMemo, useState } from "react";
import { Check, X, RotateCcw, Trophy } from "lucide-react";
import type { QuizQuestion } from "@/lib/types";

const OPTION_KEYS = ["A", "B", "C", "D"] as const;
type OptionKey = (typeof OPTION_KEYS)[number];

function optionText(q: QuizQuestion, key: OptionKey) {
  return { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }[key];
}

export function QuizPlayer({ quiz }: { quiz: QuizQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [finished, setFinished] = useState(false);

  const question = quiz[index];
  const selected = answers[question?.id];

  const score = useMemo(
    () =>
      quiz.reduce(
        (acc, q) => acc + (answers[q.id] === q.correct_answer ? 1 : 0),
        0
      ),
    [answers, quiz]
  );

  if (quiz.length === 0) {
    return <p className="text-sm text-muted">No quiz questions available.</p>;
  }

  function selectAnswer(key: OptionKey) {
    if (selected) return; // lock after first choice
    setAnswers((prev) => ({ ...prev, [question.id]: key }));
  }

  function next() {
    if (index + 1 < quiz.length) {
      setIndex((i) => i + 1);
    } else {
      setFinished(true);
    }
  }

  function retake() {
    setAnswers({});
    setIndex(0);
    setFinished(false);
  }

  if (finished) {
    const pct = Math.round((score / quiz.length) * 100);
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-highlight/12 text-highlight">
          <Trophy size={26} strokeWidth={1.75} />
        </span>
        <div>
          <p className="font-display text-3xl font-semibold">
            {score} / {quiz.length}
          </p>
          <p className="mt-1 text-sm text-muted">You scored {pct}%</p>
        </div>
        <button onClick={retake} className="btn-secondary text-sm">
          <RotateCcw size={15} />
          Retake quiz
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="label-eyebrow">
          Question {index + 1} of {quiz.length}
        </p>
        <p className="font-mono text-xs text-muted">
          Score so far: {score}/{Object.keys(answers).length}
        </p>
      </div>

      <p className="mt-3 font-display text-lg leading-relaxed text-paper">
        {question.question}
      </p>

      <div className="mt-4 space-y-2.5">
        {OPTION_KEYS.map((key) => {
          const isSelected = selected === key;
          const isCorrectOption = key === question.correct_answer;
          const showState = !!selected;

          let stateClasses = "border-border hover:border-border-light hover:bg-surface-hover";
          if (showState && isCorrectOption) {
            stateClasses = "border-teal/60 bg-teal/10";
          } else if (showState && isSelected && !isCorrectOption) {
            stateClasses = "border-danger/60 bg-danger/10";
          }

          return (
            <button
              key={key}
              onClick={() => selectAnswer(key)}
              disabled={showState}
              className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${stateClasses}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-light font-mono text-xs text-muted">
                {key}
              </span>
              <span className="flex-1 text-paper">{optionText(question, key)}</span>
              {showState && isCorrectOption && (
                <Check size={16} className="shrink-0 text-teal" />
              )}
              {showState && isSelected && !isCorrectOption && (
                <X size={16} className="shrink-0 text-danger" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex justify-end">
        <button
          onClick={next}
          disabled={!selected}
          className="btn-primary text-sm"
        >
          {index + 1 === quiz.length ? "Finish quiz" : "Next question"}
        </button>
      </div>
    </div>
  );
}
