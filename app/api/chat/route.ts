import { NextRequest, NextResponse } from "next/server";
import { runRagPipeline } from "@/lib/services/ragPipeline";
import { StudyMode } from "@/lib/types/chat";

export async function POST(req: NextRequest) {
  try {
    const { question, mode, sources } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "question is required" }, { status: 400 });
    }

    const result = await runRagPipeline(
      question,
      (mode as StudyMode) ?? "ask",
      sources
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json(
      { error: "Chat failed", detail: String(err) },
      { status: 500 }
    );
  }
}
