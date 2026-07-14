import { describe, expect, it } from "vitest";
import { loadQuestionsFromUnknown } from "@/services/questionAdapter";

describe("questionAdapter", () => {
  it("loads wrapped real-pack format with string options and correct indices", () => {
    const catalog = loadQuestionsFromUnknown({
      questions: [
        {
          id: "MED-1",
          question: "Question",
          options: ["One", "Two", "Three"],
          correct_indices: [1],
          discipline: "Biology",
          correct_answer_text: ["Two"]
        }
      ]
    });

    expect(catalog.report.valid).toBe(1);
    expect(catalog.questions[0]?.correctOptionId).toBe("B");
    expect(catalog.questions[0]?.category).toBe("Biology");
  });

  it("excludes invalid records and reports diagnostics", () => {
    const catalog = loadQuestionsFromUnknown([
      { id: "1", question: "", options: ["A"], correctAnswer: "A" },
      { id: "2", question: "Ok", options: ["A", "B"], correctAnswer: "C" },
      { id: "3", question: "Ok", options: ["A", "B"], correctAnswer: "B" }
    ]);

    expect(catalog.report.total).toBe(3);
    expect(catalog.report.valid).toBe(1);
    expect(catalog.report.issues.map((issue) => issue.code)).toContain("EMPTY_QUESTION");
    expect(catalog.report.issues.map((issue) => issue.code)).toContain("CORRECT_ANSWER_NOT_FOUND");
  });
});
