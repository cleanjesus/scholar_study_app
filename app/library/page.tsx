"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Resource } from "@/lib/types/resource";
import { UploadPanel } from "@/components/library/UploadPanel";
import { UrlIndexer } from "@/components/library/UrlIndexer";
import { ResourceGrid } from "@/components/library/ResourceGrid";
import { RefreshCw } from "lucide-react";

// Poll every 4 seconds when any resource is still pending
const POLL_INTERVAL_MS = 4000;

export default function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseTag, setCourseTag] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchLibrary = useCallback(async () => {
    try {
      const res = await fetch("/api/library");
      if (!res.ok) return;
      const data = await res.json();
      setResources(data.resources ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + auto-poll when pending items exist
  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  useEffect(() => {
    const hasPending = resources.some((r) => r.status === "pending");

    if (hasPending && !pollRef.current) {
      pollRef.current = setInterval(fetchLibrary, POLL_INTERVAL_MS);
    } else if (!hasPending && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [resources, fetchLibrary]);

  const handleDelete = useCallback((id: string) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const pendingCount = resources.filter((r) => r.status === "pending").length;
  const indexedCount = resources.filter((r) => r.status === "indexed").length;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold mb-1">Study Library</h1>
          <p className="text-slate-400 text-sm">
            Upload materials or index a course website — Human Delta indexes and embeds everything for grounded search.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Stats */}
          {resources.length > 0 && (
            <div className="flex gap-3 text-sm">
              <span className="text-slate-400">
                <span className="text-slate-200 font-semibold">{indexedCount}</span> indexed
              </span>
              {pendingCount > 0 && (
                <span className="text-amber-400 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  {pendingCount} processing
                </span>
              )}
            </div>
          )}

          {/* Refresh */}
          <button
            onClick={() => { setLoading(true); fetchLibrary(); }}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-all"
            title="Refresh library"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add Materials */}
      <div className="grid lg:grid-cols-2 gap-5 mb-10">
        {/* Course tag input */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-500 whitespace-nowrap">Course tag (optional):</label>
            <input
              type="text"
              placeholder="e.g. CHEM 101, Biology, Algorithms"
              value={courseTag}
              onChange={(e) => setCourseTag(e.target.value)}
              className="flex-1 max-w-xs px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 placeholder-slate-600 text-xs focus:outline-none focus:border-indigo-500 transition-all"
            />
            <span className="text-xs text-slate-600">Applied to all uploads below</span>
          </div>
        </div>

        <UploadPanel
          courseTag={courseTag || undefined}
          onUploaded={fetchLibrary}
        />
        <UrlIndexer onIndexed={fetchLibrary} />
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-slate-800" />
        <span className="text-xs text-slate-600 font-medium uppercase tracking-wider">
          Your Materials ({resources.length})
        </span>
        <div className="flex-1 h-px bg-slate-800" />
      </div>

      {/* Resource grid */}
      <ResourceGrid
        resources={resources}
        loading={loading}
        onDelete={handleDelete}
      />
    </div>
  );
}
