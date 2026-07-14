"use client";

import type { ActiveAttempt, Question } from "@/types/test";

interface QuestionNavigatorProps {
  attempt: ActiveAttempt;
  questionBank: readonly Question[];
  onJump: (index: number) => void;
}

export function QuestionNavigator({ attempt, questionBank, onJump }: QuestionNavigatorProps) {
  const bank = new Map(questionBank.map((question) => [question.id, question]));

  return (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
      {attempt.questions.map((question, index) => {
        const selected = attempt.selectedAnswers[question.id];
        const checked = attempt.checkedAnswers[question.id];
        const source = bank.get(question.id);
        const correct = checked && selected === source?.correctOptionId;
        const status =
          attempt.mode === "exam"
            ? selected
              ? "✓"
              : "—"
            : checked
              ? correct
                ? "✓"
                : "!"
              : selected
                ? "?"
                : "—";
        const isCurrent = index === attempt.currentIndex;

        return (
          <button
            key={question.id}
            type="button"
            className={`min-h-11 rounded-xl border text-sm font-semibold transition ${
              isCurrent ? "border-ink bg-ink text-white" : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
            aria-label={`Перейти к вопросу ${index + 1}, статус ${status}`}
            onClick={() => onJump(index)}
          >
            {index + 1}
            <span className="ml-1 text-xs">{status}</span>
          </button>
        );
      })}
    </div>
  );
}
