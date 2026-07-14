import rawQuestions from "../../data/questions.json";
import { loadQuestionsFromUnknown } from "@/services/questionAdapter";

export const questionCatalog = loadQuestionsFromUnknown(rawQuestions);
