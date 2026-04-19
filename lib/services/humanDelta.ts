import { HumanDelta } from "humandelta";
import { SourceChunk } from "@/lib/types/source";

const hd = new HumanDelta({ apiKey: process.env.HD_API_KEY! });
const HD_BASE = "https://api.humandelta.ai";

const hdHeaders = () => ({
  Authorization: `Bearer ${process.env.HD_API_KEY}`,
});

// ── Indexes (website crawls) ─────────────────────────────────────────────────

export async function indexWebsite(
  url: string,
  name?: string,
  maxPages = 50
) {
  return hd.indexes.create(url, { name, maxPages });
}

export async function getIndexStatus(id: string) {
  return hd.indexes.get(id);
}

export async function listIndexes(limit = 50) {
  return hd.indexes.list({ limit });
}

// ── Documents (file uploads) ─────────────────────────────────────────────────
// SDK doesn't wrap multipart yet — use raw fetch

export async function uploadDocument(
  file: File,
  category?: string
): Promise<{ success: boolean; document: { id: string; doc_name: string; file_type: string; file_size: number; created_at: string } }> {
  const form = new FormData();
  form.append("file", file, file.name);
  if (category) form.append("category", category);

  const res = await fetch(`${HD_BASE}/v1/documents`, {
    method: "POST",
    headers: hdHeaders(),
    body: form,
  });
  if (!res.ok) throw new Error(`HD upload failed: ${res.status}`);
  return res.json();
}

export async function listDocuments(category?: string): Promise<{
  documents: Array<{ id: string; doc_name: string; file_type: string; file_size: number; category: string | null; created_at: string }>;
  total: number;
}> {
  const url = new URL(`${HD_BASE}/v1/documents`);
  if (category) url.searchParams.set("category", category);
  const res = await fetch(url.toString(), { headers: hdHeaders() });
  if (!res.ok) throw new Error(`HD list documents failed: ${res.status}`);
  return res.json();
}

export async function deleteDocument(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`${HD_BASE}/v1/documents/${id}`, {
    method: "DELETE",
    headers: hdHeaders(),
  });
  if (!res.ok) throw new Error(`HD delete failed: ${res.status}`);
  return res.json();
}

export async function previewDocument(id: string): Promise<{
  id: string; doc_name: string; content_text: string;
}> {
  const res = await fetch(`${HD_BASE}/v1/documents/${id}/preview`, {
    headers: hdHeaders(),
  });
  if (!res.ok) throw new Error(`HD preview failed: ${res.status}`);
  return res.json();
}

// ── Search ───────────────────────────────────────────────────────────────────

export async function searchKnowledgeBase(
  query: string,
  topK = 8,
  sources?: ("web" | "documents")[]
): Promise<SourceChunk[]> {
  const body: Record<string, unknown> = { query, top_k: topK };
  if (sources?.length) body.sources = sources;

  const res = await fetch(`${HD_BASE}/v1/search`, {
    method: "POST",
    headers: { ...hdHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HD search failed: ${res.status}`);
  const data = await res.json();
  return (data.results ?? []) as SourceChunk[];
}

// ── Virtual Filesystem (agent memory) ────────────────────────────────────────

export async function saveAgentMemory(path: string, content: string) {
  return hd.fs.write(path, content);
}

export async function readAgentMemory(path: string) {
  return hd.fs.read(path);
}

export async function shellFs(cmd: string) {
  return hd.fs.shell(cmd);
}
