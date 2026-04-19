export type ResourceType = "pdf" | "image" | "note" | "website" | "slide" | "csv";
export type ResourceStatus = "pending" | "indexed" | "failed";

export interface Resource {
  id: string;           // same as hdDocId or hdIndexId — used as display key
  hdDocId?: string;     // doc_01j9... from POST /v1/documents
  hdIndexId?: string;   // idx_01j9... from POST /v1/indexes
  title: string;
  type: ResourceType;
  status: ResourceStatus;
  createdAt: string;
  courseTag?: string;   // passed as `category` to HD
  sourceUrl?: string;   // for website indexes
  fileSize?: number;
}
