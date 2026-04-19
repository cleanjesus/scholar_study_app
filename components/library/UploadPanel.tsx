"use client";

import { useCallback, useState } from "react";
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  FileCode,
  File,
} from "lucide-react";

const ACCEPTED = ".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv";
const MAX_MB = 10;

const FILE_ICONS: Record<string, React.ElementType> = {
  pdf: FileText,
  png: ImageIcon,
  jpg: ImageIcon,
  jpeg: ImageIcon,
  webp: ImageIcon,
  md: FileCode,
  txt: FileCode,
  csv: FileText,
};

interface UploadPanelProps {
  courseTag?: string;
  onUploaded: () => void;
}

export function UploadPanel({ courseTag, onUploaded }: UploadPanelProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [queue, setQueue] = useState<{ name: string; status: "uploading" | "done" | "error" }[]>([]);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const arr = Array.from(files);
      const invalid = arr.filter((f) => f.size > MAX_MB * 1024 * 1024);
      if (invalid.length) {
        alert(`These files exceed 10 MB: ${invalid.map((f) => f.name).join(", ")}`);
        return;
      }

      setUploading(true);
      const entries = arr.map((f) => ({ name: f.name, status: "uploading" as const }));
      setQueue(entries);

      await Promise.all(
        arr.map(async (file, i) => {
          const form = new FormData();
          form.append("file", file);
          if (courseTag) form.append("category", courseTag);

          try {
            const res = await fetch("/api/upload", { method: "POST", body: form });
            if (!res.ok) throw new Error();
            setQueue((q) =>
              q.map((e, j) => (j === i ? { ...e, status: "done" } : e))
            );
          } catch {
            setQueue((q) =>
              q.map((e, j) => (j === i ? { ...e, status: "error" } : e))
            );
          }
        })
      );

      setUploading(false);
      setTimeout(() => {
        setQueue([]);
        onUploaded();
      }, 1200);
    },
    [courseTag, onUploaded]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
        Upload Files
      </h2>

      {/* Drop zone */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-10 cursor-pointer transition-all ${
          dragging
            ? "border-indigo-400 bg-indigo-500/10"
            : "border-slate-700 hover:border-indigo-600 hover:bg-slate-800/50"
        }`}
      >
        <input
          type="file"
          multiple
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          disabled={uploading}
        />
        <UploadCloud
          className={`w-10 h-10 transition-colors ${
            dragging ? "text-indigo-400" : "text-slate-600"
          }`}
        />
        <div className="text-center">
          <p className="text-slate-300 font-medium text-sm">
            {dragging ? "Drop to upload" : "Drag & drop or click to browse"}
          </p>
          <p className="text-slate-600 text-xs mt-1">
            PDF, PNG, JPEG, WEBP, MD, TXT, CSV — max 10 MB each
          </p>
        </div>
      </label>

      {/* Upload queue */}
      {queue.length > 0 && (
        <div className="mt-4 space-y-2">
          {queue.map((item, i) => {
            const ext = item.name.split(".").pop()?.toLowerCase() ?? "";
            const Icon = FILE_ICONS[ext] ?? File;
            return (
              <div
                key={i}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800"
              >
                <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="text-sm text-slate-300 truncate flex-1">{item.name}</span>
                {item.status === "uploading" && (
                  <div className="w-3 h-3 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                )}
                {item.status === "done" && (
                  <span className="text-xs text-emerald-400 font-medium">✓</span>
                )}
                {item.status === "error" && (
                  <span className="text-xs text-red-400 font-medium">✗</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
