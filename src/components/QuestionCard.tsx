"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import type { ActiveAttempt, PublicQuestion, Question } from "@/types/test";

interface QuestionCardProps {
  attempt: ActiveAttempt;
  question: PublicQuestion;
  questionNumber: number;
  sourceQuestion?: Question;
  onSelect: (optionId: string) => void;
  onCheck: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function QuestionCard({
  attempt,
  question,
  questionNumber,
  sourceQuestion,
  onSelect,
  onCheck,
  onPrevious,
  onNext
}: QuestionCardProps) {
  const selectedOptionId = attempt.selectedAnswers[question.id];
  const isChecked = Boolean(attempt.checkedAnswers[question.id]);
  const correctOptionId = isChecked ? sourceQuestion?.correctOptionId : undefined;
  const isCorrect = isChecked && selectedOptionId === correctOptionId;

  return (
    <section className="panel p-5 sm:p-7">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">Вопрос {questionNumber}</p>
          {question.category && <p className="text-xs text-slate-500">{question.category}</p>}
        </div>
        {attempt.mode === "training" && isChecked && (
          <span
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${
              isCorrect ? "bg-mintsoft text-emerald-900" : "bg-rosesoft text-rose-900"
            }`}
          >
            {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {isCorrect ? "Верно" : "Неверно"}
          </span>
        )}
      </div>
      <h2 className="text-balance text-xl font-semibold leading-8 sm:text-2xl">{question.text}</h2>
      <div className="mt-6 space-y-3">
        {question.options.map((option, index) => {
          const selected = selectedOptionId === option.id;
          const isCorrectOption = correctOptionId === option.id;
          const isWrongSelected = isChecked && selected && !isCorrectOption;
          const disabled = attempt.mode === "training" && isChecked;

          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              className={`flex min-h-14 w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                isCorrectOption
                  ? "border-emerald-300 bg-mintsoft"
                  : isWrongSelected
                    ? "border-rose-300 bg-rosesoft"
                    : selected
                      ? "border-sky-300 bg-skysoft"
                      : "border-slate-200 bg-white hover:border-slate-300"
              }`}
              onClick={() => onSelect(option.id)}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-sm font-semibold">
                {index + 1}
              </span>
              <span className="leading-6">{option.text}</span>
            </button>
          );
        })}
      </div>
      {attempt.mode === "training" && isChecked && sourceQuestion?.explanation && (
        <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
          <strong>Объяснение: </strong>
          {sourceQuestion.explanation}
        </div>
      )}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button className="secondary-button" type="button" onClick={onPrevious}>
          Предыдущий
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          {attempt.mode === "training" && (
            <button
              className="primary-button"
              type="button"
              disabled={!selectedOptionId || isChecked}
              onClick={onCheck}
            >
              Проверить ответ
            </button>
          )}
          <button className="secondary-button" type="button" onClick={onNext}>
            Следующий
          </button>
        </div>
      </div>
    </section>
  );
}
