"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Header } from "@/components/Header";
import { useAppStore } from "@/store/useAppStore";
import type { AttemptAnswerStatus } from "@/types/test";
import { formatShortDuration } from "@/utils/formatTime";

type Filter = "all" | AttemptAnswerStatus;

export function ResultPageClient() {
  const searchParams = useSearchParams();
  const resultId = searchParams.get("id") ?? "";
  const hydrate = useAppStore((state) => state.hydrate);
  const history = useAppStore((state) => state.history);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const result = history.find((attempt) => attempt.id === resultId);
  const filteredAnswers = useMemo(() => {
    if (!result) {
      return [];
    }

    return filter === "all" ? result.answers : result.answers.filter((answer) => answer.status === filter);
  }, [filter, result]);

  if (!result) {
    return (
      <>
        <Header />
        <main className="page-shell">
          <section className="panel p-8 text-center">
            <h1 className="text-2xl font-semibold">Результат не найден</h1>
            <p className="mt-3 text-slate-600">Откройте результат из истории попыток.</p>
            <Link className="primary-button mt-6" href="/analytics">
              К аналитике
            </Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="page-shell space-y-6">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {result.mode === "exam" ? "Экзамен" : "Тренировка"}
              </p>
              <h1 className="mt-2 text-4xl font-semibold">{result.scorePercent}%</h1>
              <p className="mt-3 text-lg font-semibold">
                {result.passed ? "Тест пройден" : "Тест не пройден"}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {new Date(result.startedAt).toLocaleString("ru-RU")} ·{" "}
                {formatShortDuration(result.durationSeconds)}
              </p>
            </div>
            <div className="w-full max-w-md">
              <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${result.scorePercent}%` }}
                  aria-label={`Результат ${result.scorePercent}%`}
                />
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <Metric label="Верно" value={result.correctAnswers} />
                <Metric label="Неверно" value={result.incorrectAnswers} />
                <Metric label="Без ответа" value={result.unansweredQuestions} />
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href={result.mode === "exam" ? "/exam" : "/training"}>
              <RotateCcw size={18} aria-hidden="true" />
              Пройти ещё раз
            </Link>
            <Link className="secondary-button" href="/analytics">
              Перейти в аналитику
            </Link>
            <Link className="secondary-button" href="/">
              На главную
            </Link>
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Просмотр ответов</p>
              <h2 className="text-2xl font-semibold">Ошибки и пропуски</h2>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal size={18} aria-hidden="true" />
              <select
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-3"
                value={filter}
                onChange={(event) => setFilter(event.target.value as Filter)}
              >
                <option value="all">Все</option>
                <option value="correct">Правильные</option>
                <option value="incorrect">Неправильные</option>
                <option value="unanswered">Без ответа</option>
              </select>
            </label>
          </div>
          <div className="mt-5 space-y-4">
            {filteredAnswers.map((answer, index) => {
              const selected = answer.options.find((option) => option.id === answer.selectedOptionId);
              const correct = answer.options.find((option) => option.id === answer.correctOptionId);

              return (
                <article key={answer.questionId} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <h3 className="font-semibold leading-7">
                      {index + 1}. {answer.questionText}
                    </h3>
                    <StatusPill status={answer.status} />
                  </div>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div>
                      <dt className="font-semibold text-slate-500">Выбранный ответ</dt>
                      <dd>{selected?.text ?? "Без ответа"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Правильный ответ</dt>
                      <dd>{correct?.text ?? answer.correctOptionId}</dd>
                    </div>
                  </dl>
                  {answer.explanation && (
                    <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                      {answer.explanation}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function StatusPill({ status }: { status: AttemptAnswerStatus }) {
  const label = status === "correct" ? "Верно" : status === "incorrect" ? "Неверно" : "Без ответа";
  const className =
    status === "correct"
      ? "bg-mintsoft text-emerald-900"
      : status === "incorrect"
        ? "bg-rosesoft text-rose-900"
        : "bg-lavsoft text-indigo-900";

  return (
    <span className={`inline-flex min-h-9 items-center rounded-xl px-3 text-sm font-semibold ${className}`}>
      {label}
    </span>
  );
}
