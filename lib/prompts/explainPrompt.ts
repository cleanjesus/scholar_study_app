import { SourceChunk } from "@/lib/types/source";

export function buildExplainPrompt(
  question: string,
  visualSummary: string,
  context: SourceChunk[]
): string {
  const contextBlock = context
    .map((c, i) => `[Source ${i + 1}] (${c.page_title || c.source_url})\n${c.text}`)
    .join("\n\n");

  return `You are an expert visual explainer and tutor. A student has uploaded an image and asked a question about it.

WHAT THE IMAGE SHOWS (Gemini visual interpretation):
${visualSummary}

RELEVANT CONTEXT FROM STUDENT'S STUDY MATERIALS:
${contextBlock || "No matching materials found."}

STUDENT'S QUESTION:
${question}

Provide a thorough, grounded explanation that:
1. Interprets the visual content clearly
2. Connects it to the student's study materials where relevant
3. Answers their specific question`;
}

export function buildVisualInterpretationPrompt(question: string): string {
  return `Describe what this image shows in detail. Focus on:
- Key concepts, labels, or structures visible
- Any data, measurements, or relationships shown
- The type of diagram/chart/figure this is
Be specific and technical. This description will be used to find related study materials.

Student's question for context: ${question}`;
}
