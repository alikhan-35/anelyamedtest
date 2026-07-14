import type {
  AnswerOption,
  Question,
  QuestionCatalog,
  QuestionValidationIssue
} from "@/types/test";

const FALLBACK_OPTION_IDS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }

  if (Array.isArray(value)) {
    return value.map(asString).filter(Boolean).join("; ");
  }

  return "";
}

function normalizeOptionId(value: unknown): string {
  const text = asString(value).toUpperCase();
  const map: Record<string, string> = {
    А: "A",
    Б: "B",
    В: "C",
    Г: "D",
    Д: "E",
    Е: "F",
    A: "A",
    B: "B",
    C: "C",
    D: "D",
    E: "E",
    F: "F"
  };

  return map[text] ?? text;
}

function extractQuestionArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (isRecord(raw) && Array.isArray(raw.questions)) {
    return raw.questions;
  }

  return [];
}

function normalizeOptions(value: unknown): AnswerOption[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((option, index) => {
    if (typeof option === "string" || typeof option === "number") {
      return {
        id: FALLBACK_OPTION_IDS[index] ?? String(index + 1),
        text: String(option).trim()
      };
    }

    if (isRecord(option)) {
      return {
        id: normalizeOptionId(option.id ?? FALLBACK_OPTION_IDS[index] ?? String(index + 1)),
        text: asString(option.text ?? option.answer ?? option.value)
      };
    }

    return {
      id: FALLBACK_OPTION_IDS[index] ?? String(index + 1),
      text: ""
    };
  });
}

function normalizeCorrectAnswers(raw: RawRecord, options: AnswerOption[]): string[] {
  const direct =
    raw.correctAnswer ??
    raw.correct ??
    raw.correct_option_id ??
    raw.correctOptionId ??
    raw.answer;

  if (typeof direct === "number") {
    return [options[direct]?.id ?? ""].filter(Boolean);
  }

  if (typeof direct === "string") {
    return [normalizeOptionId(direct)].filter(Boolean);
  }

  if (Array.isArray(raw.correct_option_ids)) {
    return raw.correct_option_ids.map(normalizeOptionId).filter(Boolean);
  }

  if (Array.isArray(raw.correct_indices)) {
    return raw.correct_indices
      .filter((index): index is number => typeof index === "number")
      .map((index) => options[index]?.id ?? "")
      .filter(Boolean);
  }

  return [];
}

function issue(
  index: number,
  questionId: string | undefined,
  code: QuestionValidationIssue["code"],
  message: string
): QuestionValidationIssue {
  return { index, questionId, code, message };
}

export function loadQuestionsFromUnknown(raw: unknown): QuestionCatalog {
  const records = extractQuestionArray(raw);
  const seenQuestionIds = new Set<string>();
  const questions: Question[] = [];
  const issues: QuestionValidationIssue[] = [];

  records.forEach((record, index) => {
    if (!isRecord(record)) {
      issues.push(issue(index, undefined, "EMPTY_QUESTION", "Запись вопроса не является объектом."));
      return;
    }

    const questionId = asString(record.id ?? record.source_question_no);
    const text = asString(record.question ?? record.text);
    const options = normalizeOptions(record.options ?? record.answers);
    const optionIds = options.map((option) => option.id);
    const correctAnswers = normalizeCorrectAnswers(record, options);
    const questionIssues: QuestionValidationIssue[] = [];

    if (!questionId) {
      questionIssues.push(issue(index, undefined, "MISSING_ID", "Не указан id вопроса."));
    } else if (seenQuestionIds.has(questionId)) {
      questionIssues.push(issue(index, questionId, "DUPLICATE_ID", "Id вопроса повторяется."));
    }

    if (!text) {
      questionIssues.push(issue(index, questionId, "EMPTY_QUESTION", "Текст вопроса пустой."));
    }

    if (options.length < 2) {
      questionIssues.push(
        issue(index, questionId, "TOO_FEW_OPTIONS", "У вопроса должно быть минимум два варианта.")
      );
    }

    if (options.some((option) => !option.id || !option.text)) {
      questionIssues.push(issue(index, questionId, "EMPTY_OPTION", "Один из вариантов ответа пустой."));
    }

    if (new Set(optionIds).size !== optionIds.length) {
      questionIssues.push(
        issue(index, questionId, "DUPLICATE_OPTION_ID", "Идентификаторы вариантов повторяются.")
      );
    }

    if (correctAnswers.length === 0) {
      questionIssues.push(
        issue(index, questionId, "MISSING_CORRECT_ANSWER", "Не указан правильный ответ.")
      );
    }

    if (correctAnswers.length > 1) {
      questionIssues.push(
        issue(index, questionId, "MULTIPLE_CORRECT_ANSWERS", "Поддерживается ровно один правильный ответ.")
      );
    }

    if (correctAnswers.length === 1 && !optionIds.includes(correctAnswers[0])) {
      questionIssues.push(
        issue(index, questionId, "CORRECT_ANSWER_NOT_FOUND", "Правильный ответ отсутствует в вариантах.")
      );
    }

    if (questionIssues.length > 0) {
      issues.push(...questionIssues);
      if (questionId) {
        seenQuestionIds.add(questionId);
      }
      return;
    }

    seenQuestionIds.add(questionId);
    questions.push({
      id: questionId,
      text,
      options,
      correctOptionId: correctAnswers[0],
      category: asString(record.category ?? record.discipline ?? record.section) || undefined,
      explanation:
        asString(record.explanation ?? record.explanation_text ?? record.correct_answer_text) || undefined,
      source: asString(record.source ?? record.source_file) || undefined
    });
  });

  return {
    questions,
    report: {
      total: records.length,
      valid: questions.length,
      invalid: issues.length,
      issues
    }
  };
}
