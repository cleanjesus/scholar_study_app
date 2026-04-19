import Link from "next/link";
import { BookOpen, MessageSquare, Eye, HelpCircle, ArrowRight, Zap } from "lucide-react";

const FEATURES = [
  {
    href: "/library",
    icon: BookOpen,
    color: "from-indigo-500 to-indigo-600",
    title: "Study Materials Library",
    desc: "Upload PDFs, images, slides, and course sites. Human Delta indexes everything into a searchable knowledge base.",
  },
  {
    href: "/study",
    icon: MessageSquare,
    color: "from-violet-500 to-violet-600",
    title: "Grounded Study Chat",
    desc: "Ask questions and get answers backed by your actual materials — with source citations, not hallucinations.",
  },
  {
    href: "/explain",
    icon: Eye,
    color: "from-purple-500 to-fuchsia-600",
    title: "Explain Visuals",
    desc: "Upload a diagram or screenshot and get a grounded explanation that connects it to your course materials.",
  },
  {
    href: "/quiz",
    icon: HelpCircle,
    color: "from-pink-500 to-rose-600",
    title: "Quiz Generator",
    desc: "Generate multiple-choice or short-answer questions from any topic in your uploaded materials.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen px-6 py-16 max-w-5xl mx-auto animate-fade-up">
      {/* Hero */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-indigo-400 text-sm font-medium mb-6">
          <Zap className="w-3.5 h-3.5" />
          Human Delta + Gemini
        </div>
        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
          Study smarter with{" "}
          <span className="gradient-text">your own materials</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          ScholarLens turns your PDFs, slides, screenshots, and course websites into
          an AI-powered knowledge base. Get grounded answers, visual explanations,
          and practice quizzes — all from content you actually study.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/library"
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white font-semibold px-6 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/25"
          >
            Add Study Materials
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/study"
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl border border-slate-700 transition-all"
          >
            Start Studying
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {FEATURES.map(({ href, icon: Icon, color, title, desc }) => (
          <Link
            key={href}
            href={href}
            className="group glass rounded-2xl p-6 hover:border-indigo-500/30 transition-all hover:shadow-xl hover:shadow-indigo-500/5"
          >
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${color} mb-4`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold mb-2 group-hover:text-indigo-300 transition-colors">
              {title}
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            <div className="mt-4 flex items-center gap-1 text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
