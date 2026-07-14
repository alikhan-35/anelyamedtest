import type { ActiveAttempt, AppStorageShape, AttemptResult } from "@/types/test";

const STORAGE_KEY = "anelyamedtest:v1";
const SCHEMA_VERSION = 1;

const emptyStorage: AppStorageShape = {
  schemaVersion: SCHEMA_VERSION,
  activeAttempt: null,
  history: []
};

function hasBrowserStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isStorageShape(value: unknown): value is AppStorageShape {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<AppStorageShape>;
  return (
    candidate.schemaVersion === SCHEMA_VERSION &&
    Array.isArray(candidate.history) &&
    "activeAttempt" in candidate
  );
}

function isAttemptResult(value: unknown): value is AttemptResult {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<AttemptResult>;
  return (
    typeof candidate.id === "string" &&
    (candidate.mode === "exam" || candidate.mode === "training") &&
    typeof candidate.startedAt === "string" &&
    typeof candidate.completedAt === "string" &&
    typeof candidate.correctAnswers === "number" &&
    typeof candidate.incorrectAnswers === "number" &&
    typeof candidate.unansweredQuestions === "number" &&
    typeof candidate.scorePercent === "number" &&
    Array.isArray(candidate.answers)
  );
}

export const storageService = {
  load(): AppStorageShape {
    if (!hasBrowserStorage()) {
      return emptyStorage;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyStorage;
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      return isStorageShape(parsed) ? parsed : emptyStorage;
    } catch {
      return emptyStorage;
    }
  },

  save(data: AppStorageShape): void {
    if (!hasBrowserStorage()) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  setActiveAttempt(activeAttempt: ActiveAttempt | null): AppStorageShape {
    const next = { ...this.load(), activeAttempt };
    this.save(next);
    return next;
  },

  addResult(result: AttemptResult): AppStorageShape {
    const current = this.load();
    const history = [result, ...current.history.filter((item) => item.id !== result.id)];
    const next = { ...current, activeAttempt: null, history };
    this.save(next);
    return next;
  },

  removeResult(resultId: string): AppStorageShape {
    const current = this.load();
    const next = {
      ...current,
      history: current.history.filter((result) => result.id !== resultId)
    };
    this.save(next);
    return next;
  },

  replaceHistory(history: AttemptResult[]): AppStorageShape {
    const next = { ...this.load(), history };
    this.save(next);
    return next;
  },

  clearHistory(): AppStorageShape {
    return this.replaceHistory([]);
  },

  exportHistory(): string {
    return JSON.stringify(this.load().history, null, 2);
  },

  importHistory(rawJson: string): AppStorageShape {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) {
      throw new Error("Файл истории должен содержать массив результатов.");
    }

    const imported = parsed.filter(isAttemptResult);
    if (imported.length !== parsed.length) {
      throw new Error("В истории есть записи неподдерживаемого формата.");
    }

    return this.replaceHistory(imported);
  }
};
