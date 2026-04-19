import { NextRequest, NextResponse } from "next/server";
import { listDocuments, listIndexes } from "@/lib/services/humanDelta";
import { Resource } from "@/lib/types/resource";

export async function GET() {
  try {
    // Pull real data from Human Delta — it IS the source of truth
    const [docsData, indexes] = await Promise.all([
      listDocuments(),
      listIndexes(),
    ]);

    const resources: Resource[] = [
      // Uploaded documents
      ...docsData.documents.map((doc) => ({
        id: doc.id,
        hdDocId: doc.id,
        title: doc.doc_name,
        type: fileTypeToResourceType(doc.file_type),
        status: "indexed" as const,
        createdAt: doc.created_at,
        courseTag: doc.category ?? undefined,
        fileSize: doc.file_size,
      })),
      // Indexed websites
      ...indexes.map((job: { id: string; name?: string; status: string; created_at?: string; seed_url?: string }) => ({
        id: job.id,
        hdIndexId: job.id,
        title: job.name ?? job.seed_url ?? job.id,
        type: "website" as const,
        status: mapIndexStatus(job.status),
        createdAt: job.created_at ?? new Date().toISOString(),
        sourceUrl: job.seed_url,
      })),
    ];

    // Sort newest first
    resources.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ resources });
  } catch (err) {
    console.error("[library GET]", err);
    return NextResponse.json(
      { error: "Failed to load library", detail: String(err) },
      { status: 500 }
    );
  }
}

function fileTypeToResourceType(fileType: string): Resource["type"] {
  const map: Record<string, Resource["type"]> = {
    pdf: "pdf",
    png: "image",
    jpeg: "image",
    jpg: "image",
    webp: "image",
    md: "note",
    txt: "note",
    csv: "csv",
  };
  return map[fileType.toLowerCase()] ?? "note";
}

function mapIndexStatus(status: string): Resource["status"] {
  if (status === "completed") return "indexed";
  if (status === "failed" || status === "cancelled") return "failed";
  return "pending";
}
