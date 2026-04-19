import {
  GoogleGenerativeAI,
  GenerateContentRequest,
  Part,
} from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const MODEL = "gemini-1.5-flash";

// ── Text generation ──────────────────────────────────────────────────────────

export async function generateText(prompt: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: MODEL });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// ── Multimodal generation (text + image) ─────────────────────────────────────

export async function generateWithImage(
  prompt: string,
  imageBase64: string,
  mimeType: "image/png" | "image/jpeg" | "image/webp"
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: MODEL });

  const imagePart: Part = {
    inlineData: { data: imageBase64, mimeType },
  };

  const request: GenerateContentRequest = {
    contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
  };

  const result = await model.generateContent(request);
  return result.response.text();
}

// ── JSON-mode generation (for quiz) ─────────────────────────────────────────

export async function generateJSON<T>(prompt: string): Promise<T> {
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(text) as T;
}
