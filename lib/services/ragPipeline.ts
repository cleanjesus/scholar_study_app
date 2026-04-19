import { searchKnowledgeBase } from "@/lib/services/humanDelta";
import { generateText } from "@/lib/services/gemini";
import { buildAnswerPrompt } from "@/lib/prompts/answerPrompt";
import { SourceChunk } from "@/lib/types/source";
import { StudyMode } from "@/lib/types/chat";

const MIN_SCORE = 0.45;

interface RagResult {
  answer: string;
  sources: SourceChunk[];
}

export async function runRagPipeline(
  question: string,
  mode: StudyMode = "ask",
  sources?: ("web" | "documents")[]
): Promise<RagResult> {
  // 1. Search Human Delta
  const chunks = await searchKnowledgeBase(question, 8, sources);

  // 2. Filter low-confidence chunks
  const filtered = chunks.filter((c) => c.score >= MIN_SCORE);

  // 3. Build prompt and call Gemini
  const prompt = buildAnswerPrompt(question, filtered, mode);
  const answer = await generateText(prompt);

  return { answer, sources: filtered };
}
