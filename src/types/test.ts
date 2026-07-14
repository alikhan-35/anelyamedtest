export type AttemptMode = "exam" | "training";

export interface AnswerOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  options: AnswerOption[];
  correctOptionId: string;
  category?: string;
  explanation?: string;
  source?: string;
}

export interface PublicQuestion {
  id: string;
  text: string;
  options: AnswerOption[];
  category?: string;
}

export interface QuestionValidationIssue {
  index: number;
  questionId?: string;
  code:
    | "MISSING_ID"
    | "DUPLICATE_ID"
    | "EMPTY_QUESTION"
    | "TOO_FEW_OPTIONS"
    | "EMPTY_OPTION"
    | "DUPLICATE_OPTION_ID"
    | "MISSING_CORRECT_ANSWER"
    | "MULTIPLE_CORRECT_ANSWERS"
    | "CORRECT_ANSWER_NOT_FOUND";
  message: string;
}

export interface QuestionLoadReport {
  total: number;
  valid: number;
  invalid: number;
  issues: QuestionValidationIssue[];
}

export interface QuestionCatalog {
  questions: Question[];
  report: QuestionLoadReport;
}

export interface ActiveAttempt {
  id: string;
  mode: AttemptMode;
  startedAt: string;
  endsAt: string;
  currentIndex: number;
  questions: PublicQuestion[];
  selectedAnswers: Record<string, string>;
  checkedAnswers: Record<string, boolean>;
}

export type AttemptAnswerStatus = "correct" | "incorrect" | "unanswered";

export interface AttemptAnswer {
  questionId: string;
  questionText: string;
  category?: string;
  options: AnswerOption[];
  selectedOptionId?: string;
  correctOptionId: string;
  status: AttemptAnswerStatus;
  explanation?: string;
}

export interface AttemptResult {
  id: string;
  mode: AttemptMode;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  scorePercent: number;
  passed: boolean;
  answers: AttemptAnswer[];
}

export interface AppStorageShape {
  schemaVersion: number;
  activeAttempt: ActiveAttempt | null;
  history: AttemptResult[];
}
