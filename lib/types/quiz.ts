export type QuizType = "multiple-choice" | "short-answer";
export type Difficulty = "easy" | "medium" | "hard";

export interface QuizItem {
  id: string;
  question: string;
  type: QuizType;
  options?: string[];   // for multiple-choice
  answer: string;
  explanation?: string;
}

export interface QuizSession {
  topic: string;
  difficulty: Difficulty;
  items: QuizItem[];
  generatedAt: string;
}
