import { NextRequest, NextResponse } from "next/server";
import { indexWebsite } from "@/lib/services/humanDelta";

export async function POST(req: NextRequest) {
  try {
    const { url, name, maxPages } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    const job = await indexWebsite(url, name, maxPages ?? 50);

    return NextResponse.json({
      success: true,
      indexId: job.id,
      status: job.status,
      name: job.name,
    });
  } catch (err) {
    console.error("[index-url]", err);
    return NextResponse.json(
      { error: "Indexing failed", detail: String(err) },
      { status: 500 }
    );
  }
}
