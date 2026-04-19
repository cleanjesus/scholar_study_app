import { searchKnowledgeBase, saveAgentMemory } from "@/lib/services/humanDelta";
import { generateJSON } from "@/lib/services/gemini";
import { buildQuizPrompt } from "@/lib/prompts/quizPrompt";
import { QuizItem, QuizSession, Difficulty, QuizType } from "@/lib/types/quiz";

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
    const existing = ""; // could read existing history here
    const entry = `\n## ${session.generatedAt} — ${topic} (${difficulty})\n${items.length} questions generated.\n`;
    await saveAgentMemory("/agent/quiz-history.md", existing + entry);
  } catch {
    // Non-fatal — agent memory is a bonus feature
  }

  return session;
}
