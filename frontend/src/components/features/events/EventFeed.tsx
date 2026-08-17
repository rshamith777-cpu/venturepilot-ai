"use client";

import { useExecutionFeed } from "@/hooks/useExecutionFeed";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/State";
import { Clock, Activity } from "lucide-react";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function EventFeed({ compact = false }: { compact?: boolean }) {
  const { events } = useExecutionFeed();

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-accent-400" />
          <h3 className="text-base font-bold text-white">Execution Timeline</h3>
        </div>
        <span className="text-[10px] font-mono text-slate-500 uppercase">Live Feed</span>
      </div>
      {events.length === 0 ? (
        <EmptyState title="No Activity Persisted" description="Real execution events will stream here." />
      ) : (
        <ol className={`relative space-y-4 ${compact ? "max-h-80 overflow-y-auto" : ""}`}>
          {events.map((e, idx) => (
            <li key={e.id} className="relative flex gap-3 pl-4">
              {idx < events.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-slate-800" />}
              <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-accent-400 bg-dark-950 shadow-sm shadow-accent-400" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500">
                    {formatTime(e.created_at)}
                  </span>
                  {e.simulated && (
                    <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-amber-400">
                      simulated
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold capitalize text-slate-200 mt-0.5">
                  {e.type.replace(/_/g, " ")}
                </p>
                {e.detail && typeof e.detail.error === "string" && (
                  <p className="text-xs text-rose-400 font-mono mt-0.5">{e.detail.error}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}