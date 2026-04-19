import { StudyMode } from "@/lib/types/chat";
import { SourceChunk } from "@/lib/types/source";

export function buildAnswerPrompt(
  question: string,
  context: SourceChunk[],
  mode: StudyMode
): string {
  const contextBlock = context
    .map((c, i) => `[Source ${i + 1}] (${c.page_title || c.source_url})\n${c.text}`)
    .join("\n\n");

  if (mode === "simplify") {
    return `You are a patient, friendly tutor explaining concepts to a student.
Use simple language, analogies, and short sentences. Avoid jargon.
Base your explanation ONLY on the provided source material below.
If the answer isn't in the sources, say so honestly.

SOURCES:
${contextBlock}

STUDENT QUESTION:
${question}

Provide a clear, beginner-friendly explanation:`;
  }

  return `You are a knowledgeable study assistant. Answer the student's question using ONLY the provided source material.
Be concise and accurate. Quote or reference specific parts of the sources when possible.
If the answer isn't in the sources, say so.

SOURCES:
${contextBlock}

QUESTION:
${question}

Answer:`;
}
