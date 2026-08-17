"use client";

import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { AnalyticsOverview } from "@/types";
import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/State";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
      <p className="text-xs font-mono uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-white">{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-slate-500 font-mono">{hint}</p>}
    </div>
  );
}

export function MetricsGrid() {
  const state = useApi(() =>
    api.get<{ data: AnalyticsOverview }>("/analytics/overview").then((r) => r.data),
  );

  if (state.loading) return <LoadingState label="Computing metrics..." />;

  const m = state.data;

  return (
    <Card>
      <h3 className="mb-4 text-base font-bold text-white">System Operations & Performance</h3>
      {!m ? (
        <p className="text-xs text-slate-400">No metrics calculated yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <Stat label="Goals" value={String(m.total_goals)} />
          <Stat label="Tasks Completed" value={String(m.completed_tasks)} />
          <Stat label="Agent Runs" value={String(m.agent_runs)} />
          <Stat label="Tool Calls" value={String(m.tool_calls)} />
          <Stat
            label="AI Automation"
            value={`${Math.round((m.ai_automation_rate || 0) * 100)}%`}
          />
        </div>
      )}
    </Card>
  );
}