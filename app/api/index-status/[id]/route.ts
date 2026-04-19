import { NextRequest, NextResponse } from "next/server";
import { getIndexStatus } from "@/lib/services/humanDelta";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = await getIndexStatus(id);
    return NextResponse.json({
      id: job.id,
      status: job.status,
      name: job.name,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
