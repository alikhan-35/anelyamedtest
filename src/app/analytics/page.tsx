"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Header } from "@/components/Header";
import {
  buildAnalyticsSummary,
  buildCategoryStats,
  filterHistory
} from "@/services/analyticsService";
import { storageService } from "@/services/storageService";
import { useAppStore } from "@/store/useAppStore";
import type { AttemptMode } from "@/types/test";
import { formatShortDuration } from "@/utils/formatTime";

type HistoryFilter = AttemptMode | "all";

export default function AnalyticsPage() {
  const hydrate = useAppStore((state) => state.hydrate);
  const history = useAppStore((state) => state.history);
  const removeResult = useAppStore((state) => state.removeResult);
  const clearHistory = useAppStore((state) => state.clearHistory);
  const replaceHistory = useAppStore((state) => state.replaceHistory);
  const [modeFilter, setModeFilter] = useState<HistoryFilter>("all");
  const [sortBy, setSortBy] = useState<"date" | "score">("date");
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const summary = buildAnalyticsSummary(history);
  const categoryStats = buildCategoryStats(history).slice(0, 8);
  const visibleHistory = useMemo(() => {
    const filtered = filterHistory(history, modeFilter);
    return filtered.sort((a, b) => {
      if (sortBy === "score") {
        return b.scorePercent - a.scorePercent;
      }

      return Date.parse(b.completedAt) - Date.parse(a.completedAt);
    });
  }, [history, modeFilter, sortBy]);

  const trendData = [...history]
    .reverse()
    .map((attempt, index) => ({ name: `${index + 1}`, score: attempt.scorePercent }));

  const exportHistory = () => {
    const blob = new Blob([storageService.exportHistory()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "anelyamedtest-history.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importHistory = () => {
    try {
      setImportError("");
      const data = storageService.importHistory(importText);
      replaceHistory(data.history);
      setImportText("");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Не удалось импортировать историю.");
    }
  };

  return (
    <>
      <Header />
      <main className="page-shell space-y-6">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Аналитика</p>
              <h1 className="text-3xl font-semibold">Динамика подготовки</h1>
            </div>
            <Link className="primary-button" href="/">
              На главную
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Попыток" value={summary.totalAttempts} />
            <Metric label="Экзаменов" value={summary.examAttempts} />
            <Metric label="Тренировок" value={summary.trainingAttempts} />
            <Metric label="Пройдено экзаменов" value={summary.passedExams} />
            <Metric label="Средний балл" value={`${summary.averageScore}%`} />
            <Metric label="Лучший балл" value={`${summary.bestScore}%`} />
            <Metric label="Последний балл" value={`${summary.lastScore}%`} />
            <Metric label="Среднее время" value={formatShortDuration(summary.averageDurationSeconds)} />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <ChartPanel title="Результаты по попыткам" empty={trendData.length === 0}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#5c8df6" strokeWidth={3} />
            </LineChart>
          </ChartPanel>
          <ChartPanel title="Категории для повторения" empty={categoryStats.length === 0}>
            <BarChart data={categoryStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" hide />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="percent" fill="#81c7b5" />
            </BarChart>
          </ChartPanel>
        </section>

        <section className="panel p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">История</p>
              <h2 className="text-2xl font-semibold">Завершённые попытки</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-3"
                value={modeFilter}
                onChange={(event) => setModeFilter(event.target.value as HistoryFilter)}
              >
                <option value="all">Все режимы</option>
                <option value="exam">Экзамен</option>
                <option value="training">Тренировка</option>
              </select>
              <select
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-3"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as "date" | "score")}
              >
                <option value="date">Сначала новые</option>
                <option value="score">По результату</option>
              </select>
              <button className="secondary-button" type="button" onClick={exportHistory}>
                Экспорт
              </button>
              <button
                className="danger-button"
                type="button"
                onClick={() => {
                  if (window.confirm("Очистить всю историю попыток?")) {
                    clearHistory();
                  }
                }}
              >
                Очистить
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-y-2 text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="px-3 py-2">Дата</th>
                  <th className="px-3 py-2">Режим</th>
                  <th className="px-3 py-2">Результат</th>
                  <th className="px-3 py-2">Верно</th>
                  <th className="px-3 py-2">Неверно</th>
                  <th className="px-3 py-2">Без ответа</th>
                  <th className="px-3 py-2">Время</th>
                  <th className="px-3 py-2">Действия</th>
                </tr>
              </thead>
              <tbody>
                {visibleHistory.map((attempt) => (
                  <tr key={attempt.id} className="bg-white">
                    <td className="rounded-l-xl px-3 py-3">
                      {new Date(attempt.completedAt).toLocaleString("ru-RU")}
                    </td>
                    <td className="px-3 py-3">{attempt.mode === "exam" ? "Экзамен" : "Тренировка"}</td>
                    <td className="px-3 py-3 font-semibold">{attempt.scorePercent}%</td>
                    <td className="px-3 py-3">{attempt.correctAnswers}</td>
                    <td className="px-3 py-3">{attempt.incorrectAnswers}</td>
                    <td className="px-3 py-3">{attempt.unansweredQuestions}</td>
                    <td className="px-3 py-3">{formatShortDuration(attempt.durationSeconds)}</td>
                    <td className="rounded-r-xl px-3 py-3">
                      <div className="flex gap-2">
                        <Link className="secondary-button min-h-9 px-3 py-1" href={`/results?id=${encodeURIComponent(attempt.id)}`}>
                          Просмотр
                        </Link>
                        <button
                          className="secondary-button min-h-9 px-3 py-1"
                          type="button"
                          onClick={() => {
                            if (window.confirm("Удалить эту попытку?")) {
                              removeResult(attempt.id);
                            }
                          }}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visibleHistory.length === 0 && (
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                История пока пуста. Завершите экзамен или тренировку, чтобы увидеть аналитику.
              </p>
            )}
          </div>
        </section>

        <section className="panel p-6">
          <h2 className="text-xl font-semibold">Импорт истории</h2>
          <p className="mt-2 text-sm text-slate-600">Вставьте JSON, ранее экспортированный из приложения.</p>
          <textarea
            className="mt-4 min-h-32 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          {importError && <p className="mt-3 rounded-xl bg-rosesoft p-3 text-sm text-rose-900">{importError}</p>}
          <button className="primary-button mt-4" type="button" disabled={!importText.trim()} onClick={importHistory}>
            Импортировать
          </button>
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

function ChartPanel({
  title,
  empty,
  children
}: {
  title: string;
  empty: boolean;
  children: React.ReactElement;
}) {
  return (
    <div className="panel p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-4 h-72">
        {empty ? (
          <div className="grid h-full place-items-center rounded-2xl bg-slate-50 text-center text-sm text-slate-500">
            Нет завершённых попыток
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
