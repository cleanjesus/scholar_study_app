import { SourceChunk } from "./source";

export type StudyMode = "ask" | "simplify";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
  mode?: StudyMode;
  createdAt: string;
}
