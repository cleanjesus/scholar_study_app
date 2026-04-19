"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  MessageSquare,
  Eye,
  HelpCircle,
  Library,
  GraduationCap,
} from "lucide-react";

const NAV = [
  { href: "/library",  label: "Library",    icon: Library },
  { href: "/study",    label: "Study Chat", icon: MessageSquare },
  { href: "/explain",  label: "Explain",    icon: Eye },
  { href: "/quiz",     label: "Quiz",       icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-40">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/20">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
          </div>
          <span className="font-semibold text-slate-100 tracking-tight">ScholarLens</span>
        </Link>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800">
          <p className="text-xs text-slate-500">
            Powered by{" "}
            <span className="text-indigo-400">Human Delta</span> +{" "}
            <span className="text-purple-400">Gemini</span>
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-400" />
          <span className="font-semibold text-sm">ScholarLens</span>
        </Link>
        <nav className="flex gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`p-2 rounded-md ${
                pathname.startsWith(href)
                  ? "bg-indigo-500/15 text-indigo-400"
                  : "text-slate-400"
              }`}
              title={label}
            >
              <Icon className="w-4 h-4" />
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
