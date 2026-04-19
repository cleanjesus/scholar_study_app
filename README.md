# ScholarLens

> An accessibility-focused study assistant that lets students search, understand, and quiz themselves on their own course materials.
> Built with **Human Delta** (retrieval) + **Gemini** (reasoning) for the FullyHacks Education & Social Justice track.

---

## What It Does

Students upload PDFs, images, slides, or paste a course website URL. ScholarLens indexes everything into Human Delta, then lets them:

1. **Ask questions** grounded in their own materials (RAG chat)
2. **Explain a diagram or screenshot** using Gemini vision + HD context
3. **Generate a quiz** from any topic or uploaded file

No hallucinated answers. Every response cites the actual source chunk.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Retrieval | Human Delta SDK (`npm install humandelta`) |
| Reasoning | Gemini 1.5 Flash (`@google/generative-ai`) |
| Storage | Human Delta is the store — no database needed |

---

## How Human Delta Is Used

| Feature | Endpoint |
|---|---|
| Upload PDF / image / notes | `POST /v1/documents` (multipart, raw fetch) |
| Index a course website | `hd.indexes.create(url, { maxPages })` |
| Poll until indexed | `job.wait()` (SDK built-in, polls every 3s) |
| RAG search | `hd.search(query, topK, { sources })` |
| Populate library page | `GET /v1/documents` + `hd.indexes.list()` |
| Delete a material | `DELETE /v1/documents/{id}` |
| Save quiz history | `hd.fs.write("/agent/quiz-history.md", ...)` |
| Preview extracted text | `GET /v1/documents/{id}/preview` |

**Supported upload types:** PDF, PNG, JPEG, WEBP, TXT, MD, CSV (max 10 MB each)

---

## MVP Scope (What Gets Built)

### Phase 1 — Foundation (do this first, ~1h)
- Project scaffolding (Next.js + Tailwind + shadcn)
- `.env.local` with `HD_API_KEY` and `GEMINI_API_KEY`
- Core types: `Resource`, `SourceChunk`, `ChatMessage`, `QuizItem`
- `lib/services/humanDelta.ts` — HD SDK wrapper
- `lib/services/gemini.ts` — Gemini wrapper (text + multimodal)

### Phase 2 — Library Page (~1.5h)
- Upload panel: PDF, image, MD, CSV drag-and-drop → `POST /api/upload` → HD
- URL indexer: paste URL → `POST /api/index-url` → HD crawl
- Library grid: pulls from `GET /v1/documents` + `hd.indexes.list()` — **HD is the source of truth**
- Status badge: shows `pending → indexed` by polling `job.refresh()`
- Delete button per card

### Phase 3 — Study Chat (~1.5h)
- RAG pipeline: `hd.search(query, 8)` → build context → Gemini answer prompt
- Source toggle: "All", "My Uploads", "Indexed Sites" (maps to `sources` param)
- "Simplify" mode: same pipeline, different Gemini prompt
- Source panel: shows scored chunks with `source_url` and `page_title`

### Phase 4 — Explain Visual (~1h)
- Image dropzone → upload image to HD (`POST /v1/documents`) → search HD
- Also send image to Gemini multimodally for visual interpretation
- Combine HD context + Gemini vision → grounded explanation with sources

### Phase 5 — Quiz Generator (~1h)
- User picks a topic or filters by uploaded doc
- `hd.search(topic, 15)` → Gemini quiz prompt → parse JSON quiz items
- Multiple choice + short answer, difficulty selector
- Save results to `/agent/quiz-history.md` via `hd.fs.write(...)`

### Phase 6 — Polish (~30min)
- Landing page with feature highlights and CTAs
- Empty states, loading spinners, error messages on all pages
- Sidebar navigation

---

## Pages

| Route | Purpose |
|---|---|
| `/` | Landing: headline, features, "Get Started" |
| `/library` | Upload, index URLs, view/delete materials |
| `/study` | RAG chat with source panel |
| `/explain` | Visual explanation (image + question) |
| `/quiz` | Quiz generator + results |

---

## API Routes

| Route | Handler |
|---|---|
| `POST /api/upload` | Forward multipart to HD `POST /v1/documents` |
| `POST /api/index-url` | Call `hd.indexes.create(url)`, return `index_id` |
| `GET /api/library` | `GET /v1/documents` + `hd.indexes.list()` merged |
| `DELETE /api/library/[id]` | `DELETE /v1/documents/{id}` |
| `POST /api/chat` | RAG pipeline: HD search → Gemini |
| `POST /api/explain` | Upload image to HD, search HD, Gemini vision |
| `POST /api/quiz` | HD search → Gemini quiz gen → save to `/agent/` |

---

## File Structure

```
scholarlens/
  app/
    layout.tsx
    page.tsx                    ← landing
    globals.css
    library/page.tsx
    study/page.tsx
    explain/page.tsx
    quiz/page.tsx
    api/
      upload/route.ts
      index-url/route.ts
      library/route.ts
      library/[id]/route.ts
      chat/route.ts
      explain/route.ts
      quiz/route.ts
  components/
    layout/
      Sidebar.tsx
      PageShell.tsx
    library/
      ResourceCard.tsx
      UploadPanel.tsx
      UrlIndexer.tsx
    study/
      ChatWindow.tsx
      MessageBubble.tsx
      SourcePanel.tsx
    explain/
      ImageDropzone.tsx
      ExplanationCard.tsx
    quiz/
      QuizCard.tsx
      QuizForm.tsx
    common/
      EmptyState.tsx
      LoadingState.tsx
  lib/
    services/
      humanDelta.ts           ← HD SDK wrapper
      gemini.ts               ← Gemini wrapper
      ragPipeline.ts          ← search → context → Gemini
      visualPipeline.ts       ← image upload → search → Gemini vision
      quizPipeline.ts         ← search → quiz gen → save to /agent/
    prompts/
      answerPrompt.ts
      simplifyPrompt.ts
      explainPrompt.ts
      quizPrompt.ts
    types/
      resource.ts
      source.ts
      chat.ts
      quiz.ts
  .env.example
  package.json
  tsconfig.json
  tailwind.config.ts
  next.config.ts
```

---

## Types

### `Resource` (`lib/types/resource.ts`)
```ts
export type ResourceType = "pdf" | "image" | "note" | "website" | "slide" | "csv";
export type ResourceStatus = "pending" | "indexed" | "failed";

export interface Resource {
  id: string;              // local display ID (use hdDocId or hdIndexId)
  hdDocId?: string;        // doc_01j9... returned by POST /v1/documents
  hdIndexId?: string;      // idx_01j9... returned by POST /v1/indexes
  title: string;
  type: ResourceType;
  status: ResourceStatus;
  createdAt: string;
  courseTag?: string;      // used as HD `category` param
  sourceUrl?: string;      // for website indexes
}
```

### `SourceChunk` (`lib/types/source.ts`)
```ts
// Matches real HD /v1/search response shape
export interface SourceChunk {
  chunk_id: string;
  score: number;           // cosine similarity 0-1
  text: string;
  source_url: string;
  page_title: string;
  source_type: "web" | "document";
  doc_id: string | null;
}
```

### `ChatMessage` (`lib/types/chat.ts`)
```ts
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
}
```

### `QuizItem` (`lib/types/quiz.ts`)
```ts
export type QuizType = "multiple-choice" | "short-answer";

export interface QuizItem {
  question: string;
  type: QuizType;
  options?: string[];
  answer: string;
  explanation?: string;
}
```

---

## Service Wrappers

### `lib/services/humanDelta.ts`
```ts
import { HumanDelta } from "humandelta";

const hd = new HumanDelta({ apiKey: process.env.HD_API_KEY! });

// Website indexing
export const indexWebsite = (url: string, name?: string, maxPages = 50) =>
  hd.indexes.create(url, { name, maxPages });

export const getIndexStatus = (id: string) => hd.indexes.get(id);

export const listIndexes = (limit = 20) => hd.indexes.list({ limit });

// Document upload — raw fetch because SDK doesn't wrap multipart yet
export const uploadDocument = async (file: File, category?: string) => {
  const form = new FormData();
  form.append("file", file, file.name);
  if (category) form.append("category", category);
  const res = await fetch("https://api.humandelta.ai/v1/documents", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.HD_API_KEY}` },
    body: form,
  });
  return res.json();
};

export const listDocuments = () =>
  fetch("https://api.humandelta.ai/v1/documents", {
    headers: { Authorization: `Bearer ${process.env.HD_API_KEY}` },
  }).then(r => r.json());

export const deleteDocument = (id: string) =>
  fetch(`https://api.humandelta.ai/v1/documents/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${process.env.HD_API_KEY}` },
  }).then(r => r.json());

export const previewDocument = (id: string) =>
  fetch(`https://api.humandelta.ai/v1/documents/${id}/preview`, {
    headers: { Authorization: `Bearer ${process.env.HD_API_KEY}` },
  }).then(r => r.json());

// Search
export const searchKnowledgeBase = async (
  query: string,
  topK = 8,
  sources?: ("web" | "documents")[]
) => {
  const body: Record<string, unknown> = { query, top_k: topK };
  if (sources) body.sources = sources;
  const res = await fetch("https://api.humandelta.ai/v1/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HD_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return data.results ?? [];
};

// Agent memory
export const saveAgentMemory = (path: string, content: string) =>
  hd.fs.write(path, content);

export const readAgentMemory = (path: string) => hd.fs.read(path);
```

---

## Pipelines

### RAG Pipeline (`lib/services/ragPipeline.ts`)
```
1. searchKnowledgeBase(query, 8, sources?)
2. filter chunks where score >= 0.45
3. build context block from chunk.text + chunk.source_url
4. call Gemini with answerPrompt or simplifyPrompt
5. return { answer, sources: SourceChunk[] }
```

### Visual Pipeline (`lib/services/visualPipeline.ts`)
```
1. upload image to HD via POST /v1/documents → get doc_id
2. searchKnowledgeBase(question, 5, ["documents", "web"])
3. send image + question to Gemini (multimodal) → get visual summary
4. call Gemini with explainPrompt(visualSummary + HD context)
5. return { explanation, sources }
```

### Quiz Pipeline (`lib/services/quizPipeline.ts`)
```
1. searchKnowledgeBase(topic, 15)
2. call Gemini with quizPrompt(context, count, difficulty)
3. parse JSON output → QuizItem[]
4. hd.fs.write("/agent/quiz-history.md", summary) — persist for free
5. return QuizItem[]
```

---

## Environment Variables

```env
# .env.local
HD_API_KEY=hd_live_...
GEMINI_API_KEY=AIza...
```

---

## Build Order (Hackathon Execution Plan)

1. `npx create-next-app@latest scholarlens --typescript --tailwind --app`
2. Install: `npm install humandelta @google/generative-ai`
3. `lib/types/` — all 4 type files
4. `lib/services/humanDelta.ts` + `lib/services/gemini.ts`
5. `lib/prompts/` — all 4 prompts
6. `lib/services/ragPipeline.ts` + `visualPipeline.ts` + `quizPipeline.ts`
7. API routes: `upload`, `index-url`, `library`, `chat`
8. Layout + Sidebar
9. Library page (upload + grid)
10. Study chat page
11. Explain page
12. Quiz page
13. Landing page
14. Polish: empty states, loading states, error handling

> [!NOTE]
> **Stretch goals** (if time allows): `/agent/` quiz history viewer, document preview modal showing extracted HD text, source scope toggle in study chat.

---

## What NOT to Build

- Authentication (skip it entirely)
- A real database (HD is the store)
- Microservices or separate backend
- More than 4 feature pages
- Complex state management — React state + SWR is enough
- `dashboard/` page — fold quick actions into the landing page instead