"use client";

import { Resource } from "@/lib/types/resource";
import { ResourceCard } from "./ResourceCard";
import { BookOpen } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";

interface ResourceGridProps {
  resources: Resource[];
  loading: boolean;
  onDelete: (id: string) => void;
}

export function ResourceGrid({ resources, loading, onDelete }: ResourceGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="glass rounded-xl p-4 animate-pulse"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-slate-800" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 bg-slate-800 rounded w-3/4" />
                <div className="h-2 bg-slate-800 rounded w-1/2" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-5 w-16 rounded-full bg-slate-800" />
              <div className="h-5 w-10 rounded bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Your library is empty"
        description="Upload a PDF, image, or notes file above, or index a course website URL to get started."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {resources.map((r) => (
        <ResourceCard key={r.id} resource={r} onDelete={onDelete} />
      ))}
    </div>
  );
}
