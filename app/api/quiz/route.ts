import { NextRequest, NextResponse } from "next/server";
import { runQuizPipeline } from "@/lib/services/quizPipeline";
import { Difficulty, QuizType } from "@/lib/types/quiz";

export async function POST(req: NextRequest) {
  try {
    const { topic, difficulty, type, count } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: "topic is required" }, { status: 400 });
    }

    const session = await runQuizPipeline({
      topic,
      difficulty: (difficulty as Difficulty) ?? "medium",
      type: (type as QuizType) ?? "multiple-choice",
      count: Math.min(count ?? 5, 10),
    });

    return NextResponse.json(session);
  } catch (err) {
    console.error("[quiz]", err);
    return NextResponse.json(
      { error: "Quiz generation failed", detail: String(err) },
      { status: 500 }
    );
  }
}
