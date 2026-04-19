import {
  GoogleGenerativeAI,
  GenerateContentRequest,
  Part,
} from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Gemini 3.1 Flash Lite — best free-tier fit for ScholarLens:
// 15 RPM, 250K TPM, 500 RPD, multimodal, native JSON mode, system instructions.
// Override with GEMINI_MODEL in .env.local if the ID changes (e.g. "-preview" suffix).
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";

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

// ── JSON-mode generation (native structured output + defensive parsing) ──────

export async function generateJSON<T>(prompt: string): Promise<T> {
  const model = genAI.getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(prompt);
  const raw = result.response.text();

  try {
    return JSON.parse(raw) as T;
  } catch {
    // Belt-and-suspenders: if the model wraps JSON in fences or adds prose, recover.
    return parseJsonLoose<T>(raw);
  }
}

function parseJsonLoose<T>(raw: string): T {
  let text = raw.trim();

  const fence = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fence) text = fence[1].trim();

  try {
    return JSON.parse(text) as T;
  } catch {
    // Fall back to the outermost array or object.
    const firstArr = text.indexOf("[");
    const lastArr = text.lastIndexOf("]");
    const firstObj = text.indexOf("{");
    const lastObj = text.lastIndexOf("}");

    const useArr =
      firstArr !== -1 &&
      lastArr > firstArr &&
      (firstObj === -1 || firstArr < firstObj);

    const start = useArr ? firstArr : firstObj;
    const end = useArr ? lastArr : lastObj;

    if (start === -1 || end <= start) {
      throw new Error(`Could not parse JSON from model output: ${raw.slice(0, 200)}`);
    }

    return JSON.parse(text.slice(start, end + 1)) as T;
  }
}
