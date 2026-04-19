import { NextRequest, NextResponse } from "next/server";
import { deleteDocument } from "@/lib/services/humanDelta";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteDocument(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[library DELETE]", err);
    return NextResponse.json(
      { error: "Delete failed", detail: String(err) },
      { status: 500 }
    );
  }
}
