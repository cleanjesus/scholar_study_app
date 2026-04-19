"use client";

import { useState } from "react";
import {
  FileText,
  Image as ImageIcon,
  FileCode,
  Globe,
  File,
  Trash2,
  Loader2,
} from "lucide-react";
import { Resource } from "@/lib/types/resource";

const TYPE_ICONS: Record<string, React.ElementType> = {
  pdf: FileText,
  image: ImageIcon,
  note: FileCode,
  website: Globe,
  slide: FileText,
  csv: FileText,
};

const TYPE_COLORS: Record<string, string> = {
  pdf: "text-rose-400 bg-rose-500/10",
  image: "text-violet-400 bg-violet-500/10",
  note: "text-sky-400 bg-sky-500/10",
  website: "text-emerald-400 bg-emerald-500/10",
  slide: "text-amber-400 bg-amber-500/10",
  csv: "text-teal-400 bg-teal-500/10",
};

const STATUS_STYLES: Record<string, string> = {
  indexed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  failed: "bg-red-500/15 text-red-400 border-red-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  indexed: "Indexed",
  pending: "Indexing…",
  failed: "Failed",
};

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

interface ResourceCardProps {
  resource: Resource;
  onDelete: (id: string) => void;
}

export function ResourceCard({ resource, onDelete }: ResourceCardProps) {
  const [deleting, setDeleting] = useState(false);

  const Icon = TYPE_ICONS[resource.type] ?? File;
  const iconStyle = TYPE_COLORS[resource.type] ?? "text-slate-400 bg-slate-700";

  const handleDelete = async () => {
    if (!confirm(`Remove "${resource.title}" from your library?`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/library/${resource.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      onDelete(resource.id);
    } catch {
      alert("Failed to delete. Try again.");
      setDeleting(false);
    }
  };

  return (
    <div className="group glass rounded-xl p-4 hover:border-slate-600 transition-all flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        {/* Icon + title */}
        <div className="flex items-start gap-3 min-w-0">
          <div className={`flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0 ${iconStyle}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate leading-tight">
              {resource.title}
            </p>
            {resource.sourceUrl && (
              <p className="text-xs text-slate-500 truncate mt-0.5">{resource.sourceUrl}</p>
            )}
          </div>
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
          title="Remove"
        >
          {deleting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Status badge */}
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
            STATUS_STYLES[resource.status] ?? STATUS_STYLES.pending
          }`}
        >
          {resource.status === "pending" && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5 animate-pulse" />
          )}
          {STATUS_LABELS[resource.status] ?? resource.status}
        </span>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          {resource.fileSize && <span>{formatBytes(resource.fileSize)}</span>}
          {resource.courseTag && (
            <span className="bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded">
              {resource.courseTag}
            </span>
          )}
          <span>{formatDate(resource.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
