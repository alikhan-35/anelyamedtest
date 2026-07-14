"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ClipboardCheck, GraduationCap } from "lucide-react";
import { Header } from "@/components/Header";
import { ModeCard } from "@/components/ModeCard";
import { buildAnalyticsSummary } from "@/services/analyticsService";
import { questionCatalog } from "@/services/questionBank";
import { canStartAttempt, finishAttempt, getAnsweredCount, getRemainingSeconds } from "@/services/testEngine";
import { useAppStore } from "@/store/useAppStore";
import { formatDuration } from "@/utils/formatTime";

export default function HomePage() {
  const hydrate = useAppStore((state) => state.hydrate);
  const activeAttempt = useAppStore((state) => state.activeAttempt);
  const history = useAppStore((state) => state.history);
  const setActiveAttempt = useAppStore((state) => state.setActiveAttempt);
  const saveResult = useAppStore((state) => state.saveResult);
  const report = questionCatalog.report;
  const summary = buildAnalyticsSummary(history);
  const canStart = canStartAttempt(report.valid);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (activeAttempt && getRemainingSeconds(activeAttempt) <= 0) {
      saveResult(finishAttempt(activeAttempt, questionCatalog.questions));
    }
  }, [activeAttempt, saveResult]);

  return (
    <>
      <Header />
      <main className="page-shell space-y-6">
        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="panel p-6 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">Подготовка к медтестам</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-normal sm:text-5xl">anelyamedtest</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
              Спокойное рабочее пространство для экзаменационных попыток, тренировок с проверкой и
              аналитики прогресса по реальной базе вопросов.
            </p>
          </div>
          <aside className="panel p-6">
            <p className="text-sm font-semibold text-slate-500">Состояние базы</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Metric label="Всего" value={report.total} />
              <Metric label="Валидных" value={report.valid} />
              <Metric label="Исключено" value={report.issues.length} />
              <Metric label="Нужно" value={100} />
            </div>
            {report.issues.length > 0 && (
              <details className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                <summary className="cursor-pointer font-semibold">Диагностика валидатора</summary>
                <ul className="mt-3 max-h-44 space-y-2 overflow-auto text-slate-600">
                  {report.issues.slice(0, 20).map((issue) => (
                    <li key={`${issue.index}-${issue.code}`}>
                      #{issue.index + 1}: {issue.code} — {issue.message}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </aside>
        </section>

        {activeAttempt && (
          <section className="panel p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Незавершённая попытка</p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {activeAttempt.mode === "exam" ? "Экзамен" : "Тренировка"}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Осталось {formatDuration(getRemainingSeconds(activeAttempt))}. Отвечено{" "}
                  {getAnsweredCount(activeAttempt)} из 100.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link className="primary-button" href="/test">
                  Продолжить тест
                </Link>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => {
                    if (window.confirm("Удалить незавершённую попытку?")) {
                      setActiveAttempt(null);
                    }
                  }}
                >
                  Удалить попытку
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="grid gap-6 md:grid-cols-2">
          <ModeCard
            title="Экзамен"
            description="100 вопросов за 100 минут. Результаты и правильные ответы скрыты до завершения."
            href="/exam"
            icon={GraduationCap}
            disabled={!canStart}
            disabledReason={`Найдено ${report.valid} валидных вопросов. Для запуска требуется 100.`}
          />
          <ModeCard
            title="Тренировка"
            description="Та же структура теста, но каждый ответ можно проверить сразу после выбора."
            href="/training"
            icon={ClipboardCheck}
            disabled={!canStart}
            disabledReason={`Найдено ${report.valid} валидных вопросов. Для запуска требуется 100.`}
          />
        </section>

        <section className="panel p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Краткая статистика</p>
              <h2 className="mt-1 text-2xl font-semibold">Ваш прогресс</h2>
            </div>
            <Link className="secondary-button" href="/analytics">
              Подробная аналитика
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Попыток" value={summary.totalAttempts} />
            <Metric label="Средний балл" value={`${summary.averageScore}%`} />
            <Metric label="Лучший балл" value={`${summary.bestScore}%`} />
            <Metric label="Последний" value={`${summary.lastScore}%`} />
          </div>
        </section>
      </main>
    </>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
