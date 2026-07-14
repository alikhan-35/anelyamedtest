import type { AttemptMode, AttemptResult } from "@/types/test";

export interface AnalyticsSummary {
  totalAttempts: number;
  examAttempts: number;
  trainingAttempts: number;
  passedExams: number;
  averageScore: number;
  bestScore: number;
  lastScore: number;
  averageDurationSeconds: number;
  correctPercent: number;
  incorrectPercent: number;
  unansweredPercent: number;
}

export interface CategoryStat {
  category: string;
  total: number;
  correct: number;
  incorrect: number;
  percent: number;
}

export function buildAnalyticsSummary(history: readonly AttemptResult[]): AnalyticsSummary {
  const totalAttempts = history.length;
  const examAttempts = history.filter((attempt) => attempt.mode === "exam").length;
  const trainingAttempts = history.filter((attempt) => attempt.mode === "training").length;
  const passedExams = history.filter((attempt) => attempt.mode === "exam" && attempt.passed).length;
  const totalScore = history.reduce((sum, attempt) => sum + attempt.scorePercent, 0);
  const totalDuration = history.reduce((sum, attempt) => sum + attempt.durationSeconds, 0);
  const totals = history.reduce(
    (acc, attempt) => ({
      total: acc.total + attempt.totalQuestions,
      correct: acc.correct + attempt.correctAnswers,
      incorrect: acc.incorrect + attempt.incorrectAnswers,
      unanswered: acc.unanswered + attempt.unansweredQuestions
    }),
    { total: 0, correct: 0, incorrect: 0, unanswered: 0 }
  );

  return {
    totalAttempts,
    examAttempts,
    trainingAttempts,
    passedExams,
    averageScore: totalAttempts === 0 ? 0 : Math.round(totalScore / totalAttempts),
    bestScore: totalAttempts === 0 ? 0 : Math.max(...history.map((attempt) => attempt.scorePercent)),
    lastScore: history[0]?.scorePercent ?? 0,
    averageDurationSeconds: totalAttempts === 0 ? 0 : Math.round(totalDuration / totalAttempts),
    correctPercent: totals.total === 0 ? 0 : Math.round((totals.correct / totals.total) * 100),
    incorrectPercent: totals.total === 0 ? 0 : Math.round((totals.incorrect / totals.total) * 100),
    unansweredPercent: totals.total === 0 ? 0 : Math.round((totals.unanswered / totals.total) * 100)
  };
}

export function buildCategoryStats(history: readonly AttemptResult[]): CategoryStat[] {
  const buckets = new Map<string, { total: number; correct: number; incorrect: number }>();

  history.forEach((attempt) => {
    attempt.answers.forEach((answer) => {
      if (!answer.category) {
        return;
      }

      const bucket = buckets.get(answer.category) ?? { total: 0, correct: 0, incorrect: 0 };
      bucket.total += 1;
      bucket.correct += answer.status === "correct" ? 1 : 0;
      bucket.incorrect += answer.status === "incorrect" ? 1 : 0;
      buckets.set(answer.category, bucket);
    });
  });

  return [...buckets.entries()]
    .map(([category, value]) => ({
      category,
      ...value,
      percent: Math.round((value.correct / value.total) * 100)
    }))
    .sort((a, b) => a.percent - b.percent);
}

export function filterHistory(history: readonly AttemptResult[], mode: AttemptMode | "all"): AttemptResult[] {
  return mode === "all" ? [...history] : history.filter((attempt) => attempt.mode === mode);
}
