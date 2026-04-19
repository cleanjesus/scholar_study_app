// Matches the real Human Delta /v1/search response shape
export interface SourceChunk {
  chunk_id: string;
  score: number;                    // cosine similarity 0-1
  raw_score: number;
  text: string;
  source_url: string;
  page_title: string;
  source_type: "web" | "document";
  match_type: "semantic";
  doc_id: string | null;
  score_kind: "cosine";
}
