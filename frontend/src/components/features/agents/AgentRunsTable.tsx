"use client";

import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { AgentRun } from "@/types";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState, EmptyState } from "@/components/ui/State";

export function AgentRunsTable({ limit = 20 }: { limit?: number }) {
  const state = useApi(() =>
    api.get<{ data: AgentRun[] }>(`/agent-runs?limit=${limit}`).then((r) => r.data),
  );
  const runs = state.data || [];

  return (
    <Card>
      <h3 className="mb-4 text-base font-bold text-white">Agent Execution History</h3>
      {state.loading ? (
        <LoadingState label="Loading runs..." />
      ) : runs.length === 0 ? (
        <EmptyState title="No Agent Runs Persisted" description="Execute a goal to start agent runs." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left text-xs font-mono text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">Agent</th>
                <th className="py-2.5 pr-3 font-semibold">Status</th>
                <th className="py-2.5 pr-3 font-semibold">Started</th>
                <th className="py-2.5 pr-3 font-semibold">Model</th>
                <th className="py-2.5 font-semibold">Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {runs.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-3 font-semibold text-slate-200 capitalize">{r.agent_id}</td>
                  <td className="py-3 pr-3"><StatusBadge status={r.status} /></td>
                  <td className="py-3 pr-3 text-xs font-mono text-slate-400">
                    {r.started_at ? new Date(r.started_at).toLocaleString() : "—"}
                  </td>
                  <td className="py-3 pr-3 text-xs font-mono text-accent-400">{r.model || "—"}</td>
                  <td className="py-3 text-xs text-rose-400 font-mono">{r.error || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}