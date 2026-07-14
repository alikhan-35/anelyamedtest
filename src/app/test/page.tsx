"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Menu } from "lucide-react";
import { Header } from "@/components/Header";
import { QuestionCard } from "@/components/QuestionCard";
import { QuestionNavigator } from "@/components/QuestionNavigator";
import { TestHeader } from "@/components/TestHeader";
import { useTimer } from "@/hooks/useTimer";
import { questionCatalog } from "@/services/questionBank";
import {
  checkTrainingAnswer,
  finishAttempt,
  getAnsweredCount,
  selectAnswer,
  setCurrentQuestion
} from "@/services/testEngine";
import { useAppStore } from "@/store/useAppStore";

export default function TestPage() {
  const router = useRouter();
  const hydrate = useAppStore((state) => state.hydrate);
  const activeAttempt = useAppStore((state) => state.activeAttempt);
  const setActiveAttempt = useAppStore((state) => state.setActiveAttempt);
  const saveResult = useAppStore((state) => state.saveResult);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [showMobileNavigator, setShowMobileNavigator] = useState(false);
  const remainingSeconds = useTimer(activeAttempt?.endsAt);

  const questionBank = questionCatalog.questions;
  const sourceMap = useMemo(
    () => new Map(questionBank.map((question) => [question.id, question])),
    [questionBank]
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (activeAttempt) {
        event.preventDefault();
      }
    };

    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [activeAttempt]);

  const finish = () => {
    if (!activeAttempt) {
      return;
    }

    const result = finishAttempt(activeAttempt, questionBank);
    saveResult(result);
    router.push(`/results?id=${encodeURIComponent(result.id)}`);
  };

  useEffect(() => {
    if (activeAttempt && remainingSeconds === 0) {
      finish();
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!activeAttempt) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      const current = activeAttempt.questions[activeAttempt.currentIndex];
      const nextAttempt = (index: number) => setActiveAttempt(setCurrentQuestion(activeAttempt, index));

      if (event.key === "ArrowRight") {
        nextAttempt(activeAttempt.currentIndex + 1);
      }

      if (event.key === "ArrowLeft") {
        nextAttempt(activeAttempt.currentIndex - 1);
      }

      if (event.key.toLowerCase() === "n") {
        setShowMobileNavigator((value) => !value);
      }

      if (/^[1-9]$/.test(event.key)) {
        const option = current.options[Number(event.key) - 1];
        if (option) {
          setActiveAttempt(selectAnswer(activeAttempt, current.id, option.id));
        }
      }

      if (event.key === "Enter" && activeAttempt.mode === "training") {
        setActiveAttempt(checkTrainingAnswer(activeAttempt, current.id));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeAttempt, setActiveAttempt]);

  if (!activeAttempt) {
    return (
      <>
        <Header />
        <main className="page-shell">
          <section className="panel p-8 text-center">
            <h1 className="text-2xl font-semibold">Активная попытка не найдена</h1>
            <p className="mt-3 text-slate-600">Начните экзамен или тренировку с главной страницы.</p>
            <Link className="primary-button mt-6" href="/">
              На главную
            </Link>
          </section>
        </main>
      </>
    );
  }

  const currentQuestion = activeAttempt.questions[activeAttempt.currentIndex];
  const sourceQuestion = sourceMap.get(currentQuestion.id);
  const unanswered = activeAttempt.questions.length - getAnsweredCount(activeAttempt);

  const jump = (index: number) => {
    setActiveAttempt(setCurrentQuestion(activeAttempt, index));
    setShowMobileNavigator(false);
  };

  const askFinish = () => {
    if (unanswered > 0) {
      setShowFinishConfirm(true);
      return;
    }

    finish();
  };

  return (
    <>
      <Header />
      <main className="page-shell space-y-5">
        <TestHeader attempt={activeAttempt} remainingSeconds={remainingSeconds} onFinish={askFinish} />
        <button
          className="secondary-button lg:hidden"
          type="button"
          onClick={() => setShowMobileNavigator((value) => !value)}
        >
          <Menu size={18} aria-hidden="true" />
          Навигатор
        </button>
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <QuestionCard
            attempt={activeAttempt}
            question={currentQuestion}
            questionNumber={activeAttempt.currentIndex + 1}
            sourceQuestion={sourceQuestion}
            onSelect={(optionId) => setActiveAttempt(selectAnswer(activeAttempt, currentQuestion.id, optionId))}
            onCheck={() => setActiveAttempt(checkTrainingAnswer(activeAttempt, currentQuestion.id))}
            onPrevious={() => jump(activeAttempt.currentIndex - 1)}
            onNext={() => jump(activeAttempt.currentIndex + 1)}
          />
          <aside className="panel hidden p-4 lg:block">
            <h2 className="mb-4 font-semibold">Навигатор</h2>
            <QuestionNavigator attempt={activeAttempt} questionBank={questionBank} onJump={jump} />
          </aside>
        </div>
      </main>

      {showMobileNavigator && (
        <div className="fixed inset-0 z-40 bg-ink/30 p-4 lg:hidden" role="dialog" aria-modal="true">
          <div className="panel mx-auto max-h-[90vh] max-w-xl overflow-auto p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Навигатор</h2>
              <button className="secondary-button" type="button" onClick={() => setShowMobileNavigator(false)}>
                Закрыть
              </button>
            </div>
            <QuestionNavigator attempt={activeAttempt} questionBank={questionBank} onJump={jump} />
          </div>
        </div>
      )}

      {showFinishConfirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4" role="dialog" aria-modal="true">
          <div className="panel w-full max-w-lg p-6">
            <h2 className="text-xl font-semibold">Завершить тест?</h2>
            <p className="mt-3 leading-7 text-slate-600">
              Вы ответили на {getAnsweredCount(activeAttempt)} из 100 вопросов. Без ответа осталось {unanswered}.
              Завершить тест?
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button className="secondary-button" type="button" onClick={() => setShowFinishConfirm(false)}>
                Вернуться к тесту
              </button>
              <button className="danger-button" type="button" onClick={finish}>
                Завершить
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
