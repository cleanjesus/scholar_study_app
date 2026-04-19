import { searchKnowledgeBase } from "@/lib/services/humanDelta";
import { generateWithImage } from "@/lib/services/gemini";
import {
  buildExplainPrompt,
  buildVisualInterpretationPrompt,
} from "@/lib/prompts/explainPrompt";
import { generateText } from "@/lib/services/gemini";
import { SourceChunk } from "@/lib/types/source";

interface VisualResult {
  explanation: string;
  visualSummary: string;
  sources: SourceChunk[];
}

export async function runVisualPipeline(
  imageBase64: string,
  mimeType: "image/png" | "image/jpeg" | "image/webp",
  question: string
): Promise<VisualResult> {
  // 1. Ask Gemini to interpret the image
  const interpretPrompt = buildVisualInterpretationPrompt(question);
  const visualSummary = await generateWithImage(interpretPrompt, imageBase64, mimeType);

  // 2. Search HD using the question + visual summary
  const searchQuery = `${question} ${visualSummary.slice(0, 200)}`;
  const chunks = await searchKnowledgeBase(searchQuery, 5);
  const filtered = chunks.filter((c) => c.score >= 0.4);

  // 3. Build grounded explanation
  const explainPrompt = buildExplainPrompt(question, visualSummary, filtered);
  const explanation = await generateText(explainPrompt);

  return { explanation, visualSummary, sources: filtered };
}
