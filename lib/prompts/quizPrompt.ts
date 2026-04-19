import { Difficulty, QuizType } from "@/lib/types/quiz";
import { SourceChunk } from "@/lib/types/source";

export function buildQuizPrompt(
  topic: string,
  context: SourceChunk[],
  count: number,
  difficulty: Difficulty,
  type: QuizType
): string {
  const contextBlock = context
    .map((c, i) => `[Source ${i + 1}]\n${c.text}`)
    .join("\n\n");

  const typeInstructions =
    type === "multiple-choice"
      ? `Each question must have exactly 4 options (A, B, C, D) and one correct answer.`
      : `Each question requires a short written answer (1-3 sentences).`;

  return `You are an expert educator creating a ${difficulty} difficulty quiz about: "${topic}".
${typeInstructions}

Generate ${count} quiz questions based ONLY on the source material below.
Return a JSON array with this exact shape:
[
  {
    "id": "q1",
    "question": "...",
    "type": "${type}",
    ${type === "multiple-choice" ? `"options": ["A. ...", "B. ...", "C. ...", "D. ..."],` : ""}
    "answer": "...",
    "explanation": "Brief explanation of why this is correct"
  }
]

SOURCE MATERIAL:
${contextBlock}

Return ONLY valid JSON, no markdown, no extra text.`;
}
