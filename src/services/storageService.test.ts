import { beforeEach, describe, expect, it } from "vitest";
import { storageService } from "@/services/storageService";
import { createAttempt, finishAttempt } from "@/services/testEngine";
import type { Question } from "@/types/test";

function makeQuestions(): Question[] {
  return Array.from({ length: 100 }, (_, index) => ({
    id: `q-${index}`,
    text: `Question ${index}`,
    options: [
      { id: "A", text: "Wrong" },
      { id: "B", text: "Correct" }
    ],
    correctOptionId: "B"
  }));
}

describe("storageService", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves result history", () => {
    const questions = makeQuestions();
    const attempt = createAttempt("exam", questions, new Date("2026-01-01T00:00:00.000Z"), () => 0.5);
    const result = finishAttempt(attempt, questions);

    storageService.addResult(result);

    expect(storageService.load().history).toHaveLength(1);
    expect(storageService.load().activeAttempt).toBeNull();
  });

  it("exports and imports history with validation", () => {
    const questions = makeQuestions();
    const attempt = createAttempt("exam", questions, new Date("2026-01-01T00:00:00.000Z"), () => 0.5);
    const result = finishAttempt(attempt, questions);
    storageService.addResult(result);

    const exported = storageService.exportHistory();
    window.localStorage.clear();
    storageService.importHistory(exported);

    expect(storageService.load().history[0]?.id).toBe(result.id);
  });
});
