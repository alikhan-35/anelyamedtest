import { describe, expect, it } from "vitest";
import type { ActiveAttempt, Question } from "@/types/test";
import {
  canStartAttempt,
  checkTrainingAnswer,
  createAttempt,
  finishAttempt,
  getRemainingSeconds,
  selectAnswer
} from "@/services/testEngine";

function makeQuestions(count: number): Question[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `q-${index + 1}`,
    text: `Question ${index + 1}`,
    category: index % 2 === 0 ? "A" : "B",
    options: [
      { id: "A", text: "Wrong" },
      { id: "B", text: "Correct" },
      { id: "C", text: "Other" },
      { id: "D", text: "Other 2" }
    ],
    correctOptionId: "B",
    explanation: "Because B"
  }));
}

const stableRandom = () => 0.42;

describe("testEngine", () => {
  it("selects exactly 100 unique questions", () => {
    const attempt = createAttempt("exam", makeQuestions(140), new Date("2026-01-01T00:00:00.000Z"), stableRandom);
    const ids = attempt.questions.map((question) => question.id);

    expect(attempt.questions).toHaveLength(100);
    expect(new Set(ids).size).toBe(100);
  });

  it("blocks start when there are fewer than 100 questions", () => {
    expect(canStartAttempt(99)).toBe(false);
    expect(() => createAttempt("exam", makeQuestions(99))).toThrow(/требуется 100/);
  });

  it("shuffles options while preserving the correct answer id", () => {
    const attempt = createAttempt("exam", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), () => 0);
    const result = finishAttempt(
      {
        ...attempt,
        selectedAnswers: Object.fromEntries(attempt.questions.map((question) => [question.id, "B"]))
      },
      makeQuestions(100),
      new Date("2026-01-01T00:10:00.000Z")
    );

    expect(result.correctAnswers).toBe(100);
    expect(result.answers.every((answer) => answer.options.some((option) => option.id === answer.correctOptionId))).toBe(
      true
    );
  });

  it("calculates correct, incorrect and unanswered answers", () => {
    const attempt = createAttempt("exam", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), stableRandom);
    const selectedAnswers: Record<string, string> = {};
    attempt.questions.slice(0, 90).forEach((question) => {
      selectedAnswers[question.id] = "B";
    });
    attempt.questions.slice(90, 95).forEach((question) => {
      selectedAnswers[question.id] = "A";
    });

    const result = finishAttempt(
      { ...attempt, selectedAnswers },
      makeQuestions(100),
      new Date("2026-01-01T00:20:00.000Z")
    );

    expect(result.correctAnswers).toBe(90);
    expect(result.incorrectAnswers).toBe(5);
    expect(result.unansweredQuestions).toBe(5);
    expect(result.passed).toBe(true);
  });

  it("fails at 89 correct answers", () => {
    const attempt = createAttempt("exam", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), stableRandom);
    const selectedAnswers = Object.fromEntries(attempt.questions.slice(0, 89).map((question) => [question.id, "B"]));
    const result = finishAttempt({ ...attempt, selectedAnswers }, makeQuestions(100));

    expect(result.correctAnswers).toBe(89);
    expect(result.passed).toBe(false);
  });

  it("keeps timer based on absolute timestamps", () => {
    const attempt = createAttempt("exam", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), stableRandom);

    expect(getRemainingSeconds(attempt, new Date("2026-01-01T00:30:00.000Z"))).toBe(4200);
    expect(getRemainingSeconds(attempt, new Date("2026-01-01T02:00:00.000Z"))).toBe(0);
  });

  it("fixes training answer after checking and treats unchecked selection as unanswered", () => {
    const attempt = createAttempt("training", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), stableRandom);
    const first = attempt.questions[0];
    const second = attempt.questions[1];
    const selectedFirst = selectAnswer(attempt, first.id, "B");
    const checkedFirst = checkTrainingAnswer(selectedFirst, first.id);
    const blockedChange = selectAnswer(checkedFirst, first.id, "A");
    const selectedSecond = selectAnswer(blockedChange, second.id, "B");
    const result = finishAttempt(selectedSecond, makeQuestions(100));

    expect(blockedChange.selectedAnswers[first.id]).toBe("B");
    expect(result.correctAnswers).toBe(1);
    expect(result.unansweredQuestions).toBe(99);
  });

  it("supports active attempt restoration shape", () => {
    const attempt = createAttempt("exam", makeQuestions(100), new Date("2026-01-01T00:00:00.000Z"), stableRandom);
    const restored: ActiveAttempt = JSON.parse(JSON.stringify(attempt)) as ActiveAttempt;

    expect(restored.questions).toHaveLength(100);
    expect(restored.endsAt).toBe(attempt.endsAt);
  });
});
