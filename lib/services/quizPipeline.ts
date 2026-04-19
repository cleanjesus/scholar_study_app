import {
  searchKnowledgeBase,
  saveAgentMemory,
  readAgentMemory,
} from "@/lib/services/humanDelta";
import { generateJSON } from "@/lib/services/gemini";
import { buildQuizPrompt } from "@/lib/prompts/quizPrompt";
import { QuizItem, QuizSession, Difficulty, QuizType } from "@/lib/types/quiz";

const QUIZ_HISTORY_PATH = "/agent/quiz-history.md";

interface QuizOptions {
  topic: string;
  difficulty: Difficulty;
  type: QuizType;
  count: number;
}

export async function runQuizPipeline(opts: QuizOptions): Promise<QuizSession> {
  const { topic, difficulty, type, count } = opts;

  // 1. Retrieve relevant context from HD
  const chunks = await searchKnowledgeBase(topic, 15);

  // 2. Generate quiz via Gemini JSON mode
  const prompt = buildQuizPrompt(topic, chunks, count, difficulty, type);
  const items = await generateJSON<QuizItem[]>(prompt);

  // 3. Persist to HD agent memory (free persistence, no DB needed)
  const session: QuizSession = {
    topic,
    difficulty,
    items,
    generatedAt: new Date().toISOString(),
  };

  try {
    const existing = await readExistingHistory();
    const header = existing ? "" : "# Quiz History\n";
    const entry = `\n## ${session.generatedAt} — ${topic} (${difficulty})\n${items.length} ${type} questions generated.\n`;
    await saveAgentMemory(QUIZ_HISTORY_PATH, header + existing + entry);
  } catch {
    // Non-fatal — agent memory is a bonus feature
  }

  return session;
}

async function readExistingHistory(): Promise<string> {
  try {
    const current = await readAgentMemory(QUIZ_HISTORY_PATH);
    return typeof current === "string" ? current : "";
  } catch {
    // File doesn't exist yet — that's fine, start fresh.
    return "";
  }
}
