"use client";

import AppShell from "@/components/layout/AppShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { LoadingState, EmptyState } from "@/components/ui/State";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { AnalyticsOverview } from "@/types";
import { BarChart3, TrendingUp, Cpu, Zap, Activity } from "lucide-react";

export default function AnalyticsPage() {
  const state = useApi(() => api.get<{ data: AnalyticsOverview }>("/analytics/overview").then((r) => r.data));
  const m = state.data;

  return (
    <AppShell>
      <header className="mb-6 border-b border-slate-800/80 pb-5">
        <div className="flex items-center gap-2 text-xs font-mono text-accent-400 uppercase tracking-widest mb-1">
          <BarChart3 className="h-3.5 w-3.5" /> Performance Analytics
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Workforce Telemetry</h1>
        <p className="mt-1 text-sm text-slate-400">
          Quantitative measures of AI automation rate, task completion, and execution health.
        </p>
      </header>

      {state.loading ? (
        <LoadingState label="Computing analytics metrics..." />
      ) : !m ? (
        <Card>
          <EmptyState title="No Telemetry Computed Yet" description="Execute business goals to generate operational metrics." />
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <MetricCard label="Total Agent Runs" value={m.agent_runs} icon={<Cpu className="h-5 w-5 text-accent-400" />} />
            <MetricCard label="Tool Calls Executed" value={m.tool_calls} icon={<Zap className="h-5 w-5 text-cyan-400" />} />
            <MetricCard label="Tasks Completed" value={m.completed_tasks} icon={<Activity className="h-5 w-5 text-emerald-400" />} />
            <MetricCard label="AI Automation Rate" value={`${Math.round((m.ai_automation_rate || 0) * 100)}%`} icon={<TrendingUp className="h-5 w-5 text-amber-400" />} />
          </div>

          <Card>
            <CardHeader title="Automation Efficiency Overview" subtitle="Operational vs Human Intervention ratio" />
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Autonomous AI Execution</span>
                <span className="text-emerald-400 font-bold">{Math.round((m.ai_automation_rate || 0) * 100)}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-500 via-cyan-400 to-emerald-400 transition-all duration-1000"
                  style={{ width: `${Math.max(10, Math.round((m.ai_automation_rate || 0) * 100))}%` }}
                />
              </div>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

function MetricCard({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-slate-400">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-3xl font-extrabold text-white tracking-tight">{value}</p>
    </Card>
  );
}
