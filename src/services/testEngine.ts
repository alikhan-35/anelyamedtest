import type {
  ActiveAttempt,
  AttemptAnswer,
  AttemptMode,
  AttemptResult,
  PublicQuestion,
  Question
} from "@/types/test";
import { shuffleArray, takeShuffled, type RandomSource } from "@/utils/shuffle";

export const REQUIRED_QUESTION_COUNT = 100;
export const TEST_DURATION_SECONDS = 100 * 60;
export const PASSING_CORRECT_ANSWERS = 90;

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toPublicQuestion(question: Question, random: RandomSource): PublicQuestion {
  return {
    id: question.id,
    text: question.text,
    category: question.category,
    options: shuffleArray(question.options, random)
  };
}

export function canStartAttempt(questionCount: number): boolean {
  return questionCount >= REQUIRED_QUESTION_COUNT;
}

export function createAttempt(
  mode: AttemptMode,
  questions: readonly Question[],
  now: Date = new Date(),
  random: RandomSource = Math.random
): ActiveAttempt {
  if (!canStartAttempt(questions.length)) {
    throw new Error(`Найдено ${questions.length} валидных вопросов. Для запуска требуется 100.`);
  }

  const selectedQuestions = takeShuffled(questions, REQUIRED_QUESTION_COUNT, random);
  const startedAt = now.toISOString();
  const endsAt = new Date(now.getTime() + TEST_DURATION_SECONDS * 1000).toISOString();

  return {
    id: createId(mode),
    mode,
    startedAt,
    endsAt,
    currentIndex: 0,
    questions: selectedQuestions.map((question) => toPublicQuestion(question, random)),
    selectedAnswers: {},
    checkedAnswers: {}
  };
}

export function setCurrentQuestion(attempt: ActiveAttempt, index: number): ActiveAttempt {
  const safeIndex = Math.min(Math.max(0, index), attempt.questions.length - 1);
  return { ...attempt, currentIndex: safeIndex };
}

export function selectAnswer(
  attempt: ActiveAttempt,
  questionId: string,
  optionId: string
): ActiveAttempt {
  if (attempt.mode === "training" && attempt.checkedAnswers[questionId]) {
    return attempt;
  }

  return {
    ...attempt,
    selectedAnswers: {
      ...attempt.selectedAnswers,
      [questionId]: optionId
    }
  };
}

export function checkTrainingAnswer(attempt: ActiveAttempt, questionId: string): ActiveAttempt {
  if (attempt.mode !== "training" || !attempt.selectedAnswers[questionId]) {
    return attempt;
  }

  return {
    ...attempt,
    checkedAnswers: {
      ...attempt.checkedAnswers,
      [questionId]: true
    }
  };
}

export function getAnsweredCount(attempt: ActiveAttempt): number {
  if (attempt.mode === "training") {
    return Object.keys(attempt.checkedAnswers).length;
  }

  return Object.keys(attempt.selectedAnswers).length;
}

export function getRemainingSeconds(attempt: ActiveAttempt, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((Date.parse(attempt.endsAt) - now.getTime()) / 1000));
}

function makeQuestionMap(questions: readonly Question[]): Map<string, Question> {
  return new Map(questions.map((question) => [question.id, question]));
}

export function finishAttempt(
  attempt: ActiveAttempt,
  sourceQuestions: readonly Question[],
  completedAt: Date = new Date()
): AttemptResult {
  const questionMap = makeQuestionMap(sourceQuestions);
  const answers: AttemptAnswer[] = attempt.questions.map((publicQuestion) => {
    const source = questionMap.get(publicQuestion.id);

    if (!source) {
      throw new Error(`Вопрос ${publicQuestion.id} не найден в исходной базе.`);
    }

    const selectedOptionId = attempt.selectedAnswers[publicQuestion.id];
    const isCheckedTrainingAnswer =
      attempt.mode !== "training" || Boolean(attempt.checkedAnswers[publicQuestion.id]);
    const effectiveSelectedOptionId = isCheckedTrainingAnswer ? selectedOptionId : undefined;
    const status =
      effectiveSelectedOptionId === undefined
        ? "unanswered"
        : effectiveSelectedOptionId === source.correctOptionId
          ? "correct"
          : "incorrect";

    return {
      questionId: publicQuestion.id,
      questionText: publicQuestion.text,
      category: publicQuestion.category,
      options: publicQuestion.options,
      selectedOptionId: effectiveSelectedOptionId,
      correctOptionId: source.correctOptionId,
      status,
      explanation: source.explanation
    };
  });

  const correctAnswers = answers.filter((answer) => answer.status === "correct").length;
  const incorrectAnswers = answers.filter((answer) => answer.status === "incorrect").length;
  const unansweredQuestions = answers.filter((answer) => answer.status === "unanswered").length;
  const totalQuestions = answers.length;
  const scorePercent = Math.round((correctAnswers / totalQuestions) * 100);
  const durationSeconds = Math.max(
    0,
    Math.round((completedAt.getTime() - Date.parse(attempt.startedAt)) / 1000)
  );

  return {
    id: attempt.id,
    mode: attempt.mode,
    startedAt: attempt.startedAt,
    completedAt: completedAt.toISOString(),
    durationSeconds,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    scorePercent,
    passed: correctAnswers >= PASSING_CORRECT_ANSWERS,
    answers
  };
}
