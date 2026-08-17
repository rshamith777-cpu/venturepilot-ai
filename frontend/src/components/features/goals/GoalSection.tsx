"use client";

import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/State";
import { Button } from "@/components/ui/Button";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { Goal } from "@/types";
import { Target, ArrowRight } from "lucide-react";

export function GoalCard({ goal, onOpen }: { goal: Goal; onOpen?: (id: string) => void }) {
  const pct = Math.min(100, Math.round(goal.progress_pct || 0));
  return (
    <div
      className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition-all hover:border-slate-700"
      onClick={() => onOpen?.(goal.id)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-accent-400" />
          <h4 className="text-sm font-semibold text-white">{goal.title}</h4>
        </div>
        <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">{goal.status}</span>
      </div>
      <p className="mt-2 text-xs text-slate-400 font-mono">
        Target {goal.target_value} {goal.target_metric}
        {goal.timeframe ? ` · ${goal.timeframe}` : ""}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-accent-500 shadow-sm shadow-accent-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function GoalSection() {
  const state = useApi(() => api.get<{ data: Goal[] }>("/goals").then((r) => r.data));

  if (state.loading) return <LoadingState label="Loading goals..." />;
  if (state.error) return <ErrorState message={state.error} onRetry={() => state.run()} />;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Active Goals</h3>
        <a href="/command-center" className="text-xs font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-1">New goal <ArrowRight className="h-3 w-3" /></a>
      </div>
      {state.data && state.data.length > 0 ? (
        <div className="space-y-3">
          {state.data.map((g) => <GoalCard key={g.id} goal={g} />)}
        </div>
      ) : (
        <EmptyState
          title="No Active Goals"
          description="Create a goal in the Command Center to start your AI workforce."
          action={<a href="/command-center"><Button className="mt-2">Create Goal</Button></a>}
        />
      )}
    </Card>
  );
}