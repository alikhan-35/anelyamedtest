"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, GraduationCap } from "lucide-react";
import { Header } from "@/components/Header";
import { questionCatalog } from "@/services/questionBank";
import { canStartAttempt, createAttempt } from "@/services/testEngine";
import { useAppStore } from "@/store/useAppStore";
import type { AttemptMode } from "@/types/test";

interface StartModePageProps {
  mode: AttemptMode;
}

export function StartModePage({ mode }: StartModePageProps) {
  const router = useRouter();
  const hydrate = useAppStore((state) => state.hydrate);
  const activeAttempt = useAppStore((state) => state.activeAttempt);
  const setActiveAttempt = useAppStore((state) => state.setActiveAttempt);
  const isExam = mode === "exam";
  const validCount = questionCatalog.report.valid;
  const canStart = canStartAttempt(validCount);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const start = () => {
    if (!canStart) {
      return;
    }

    if (
      activeAttempt &&
      !window.confirm("У вас есть незавершённая попытка. Начать новую и заменить её?")
    ) {
      return;
    }

    const attempt = createAttempt(mode, questionCatalog.questions);
    setActiveAttempt(attempt);
    router.push("/test");
  };

  return (
    <>
      <Header />
      <main className="page-shell">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-lavsoft">
                {isExam ? <GraduationCap aria-hidden="true" /> : <ClipboardCheck aria-hidden="true" />}
              </div>
              <p className="text-sm font-semibold text-slate-500">
                {isExam ? "Режим экзамена" : "Режим тренировки"}
              </p>
              <h1 className="mt-2 text-3xl font-semibold">
                {isExam ? "Экзамен на 100 вопросов" : "Тренировка с мгновенной проверкой"}
              </h1>
              <p className="mt-4 leading-7 text-slate-600">
                {isExam
                  ? "Ответы можно менять до завершения. Правильные варианты и объяснения появятся только в результате."
                  : "После выбора нажмите «Проверить ответ». Проверенный ответ фиксируется и уже не меняется."}
              </p>
            </div>
            <div className="w-full rounded-2xl bg-slate-50 p-5 lg:max-w-sm">
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Вопросов в попытке</dt>
                  <dd className="font-semibold">100</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Время</dt>
                  <dd className="font-semibold">100 минут</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Проходной балл</dt>
                  <dd className="font-semibold">90</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Валидных вопросов</dt>
                  <dd className="font-semibold">{validCount}</dd>
                </div>
              </dl>
            </div>
          </div>
          {!canStart && (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rosesoft p-4 text-sm text-rose-900">
              Найдено {validCount} валидных вопросов. Для запуска требуется 100.
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button className="primary-button" type="button" disabled={!canStart} onClick={start}>
              Начать тест
            </button>
            {activeAttempt && (
              <button className="secondary-button" type="button" onClick={() => router.push("/test")}>
                Продолжить текущую попытку
              </button>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
