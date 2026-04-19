import { NextRequest, NextResponse } from "next/server";
import { uploadDocument } from "@/lib/services/humanDelta";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const category = formData.get("category") as string | undefined;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Forward to Human Delta
    const result = await uploadDocument(file, category ?? undefined);

    return NextResponse.json({
      success: true,
      document: result.document,
    });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json(
      { error: "Upload failed", detail: String(err) },
      { status: 500 }
    );
  }
}
