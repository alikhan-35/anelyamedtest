"use client";

import { Clock, Flag } from "lucide-react";
import type { ActiveAttempt } from "@/types/test";
import { getAnsweredCount } from "@/services/testEngine";
import { formatDuration } from "@/utils/formatTime";

interface TestHeaderProps {
  attempt: ActiveAttempt;
  remainingSeconds: number;
  onFinish: () => void;
}

export function TestHeader({ attempt, remainingSeconds, onFinish }: TestHeaderProps) {
  const answered = getAnsweredCount(attempt);
  const unanswered = attempt.questions.length - answered;
  const isWarning = remainingSeconds <= 10 * 60;

  return (
    <div className="panel sticky top-0 z-20 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">
            {attempt.mode === "exam" ? "Экзамен" : "Тренировка"}
          </p>
          <h1 className="text-xl font-semibold">Вопрос {attempt.currentIndex + 1} из 100</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold ${
              isWarning ? "bg-rosesoft text-rose-900" : "bg-mintsoft text-emerald-900"
            }`}
          >
            <Clock size={18} aria-hidden="true" />
            {formatDuration(remainingSeconds)}
          </span>
          <span className="inline-flex min-h-11 items-center rounded-xl bg-skysoft px-3">
            Отвечено: {answered}
          </span>
          <span className="inline-flex min-h-11 items-center rounded-xl bg-lavsoft px-3">
            Без ответа: {unanswered}
          </span>
          <button className="danger-button" type="button" onClick={onFinish}>
            <Flag size={18} aria-hidden="true" />
            Завершить
          </button>
        </div>
      </div>
      {remainingSeconds <= 5 * 60 && (
        <p className="mt-3 rounded-xl bg-rosesoft px-3 py-2 text-sm text-rose-900">
          Осталось меньше 5 минут. Проверьте пропущенные вопросы.
        </p>
      )}
      {remainingSeconds > 5 * 60 && remainingSeconds <= 10 * 60 && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Осталось меньше 10 минут.
        </p>
      )}
    </div>
  );
}
