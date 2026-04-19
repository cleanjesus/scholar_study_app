import { NextRequest, NextResponse } from "next/server";
import { runVisualPipeline } from "@/lib/services/visualPipeline";

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType, question } = await req.json();

    if (!imageBase64 || !question) {
      return NextResponse.json(
        { error: "imageBase64 and question are required" },
        { status: 400 }
      );
    }

    const result = await runVisualPipeline(
      imageBase64,
      mimeType ?? "image/png",
      question
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error("[explain]", err);
    return NextResponse.json(
      { error: "Explain failed", detail: String(err) },
      { status: 500 }
    );
  }
}
