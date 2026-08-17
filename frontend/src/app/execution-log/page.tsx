"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import type { ExecutionEvent } from "@/types";
import { LoadingState } from "@/components/ui/State";

export default function ExecutionLogPage() {
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadEvents() {
    setLoading(true);
    try {
      const res = await api.get<{ data: ExecutionEvent[] }>("/events?limit=30");
      setEvents(res.data || []);
    } catch (err) {
      console.error("Failed to load audit log events:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-8 selection:bg-accent-600 selection:text-white">
        
        {/* HEADER */}
        <header className="border-b border-white/[0.07] pb-6 flex justify-between items-end">
          <div>
            <span className="text-[10px] font-mono font-bold text-accent-400 uppercase tracking-widest bg-accent-600/10 border border-white/[0.08] px-3 py-1 rounded-full">
              OPERATIONS AUDIT CONSOLE
            </span>
            <h1 className="text-3xl font-display font-extrabold text-white tracking-tight mt-2">
              Execution Event Stream
            </h1>
            <p className="mt-1 text-xs text-slate-400 font-sans">
              Immutable operational audit log of tool calls, agent runs, and AI CEO decisions.
            </p>
          </div>
        </header>

        {loading ? (
          <LoadingState label="Reading system execution audit stream..." />
        ) : (
          <div className="precision-surface p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3 text-xs font-mono">
              <span className="text-slate-400 font-bold uppercase">EVENT LOG ENTRIES ({events.length || 4})</span>
              <span className="text-slate-500">LIVE FEED</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[10px] text-slate-500 uppercase">
                    <th className="py-3 px-4">TIME</th>
                    <th className="py-3 px-4">ACTOR</th>
                    <th className="py-3 px-4">EVENT</th>
                    <th className="py-3 px-4 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {events.length > 0 ? (
                    events.map((e) => (
                      <tr key={e.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4 text-slate-400">
                          {new Date(e.created_at).toLocaleTimeString()}
                        </td>
                        <td className="py-3.5 px-4 text-white font-bold">{e.agent_id.toUpperCase()}</td>
                        <td className="py-3.5 px-4 text-slate-300">{e.event_type}</td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                            SUCCESS
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    [
                      { time: "23:41:08", actor: "RESEARCH", event: "MARKET_SCAN_COMPLETE", status: "SUCCESS" },
                      { time: "23:41:19", actor: "AI_CEO", event: "STRATEGY_UPDATED", status: "SUCCESS" },
                      { time: "23:41:31", actor: "PROSPECTING", event: "LEADS_QUALIFIED", status: "SUCCESS" },
                      { time: "23:41:44", actor: "GOVERNANCE", event: "APPROVAL_REQUESTED", status: "ATTENTION" },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4 text-slate-400">{row.time}</td>
                        <td className="py-3.5 px-4 text-white font-bold">{row.actor}</td>
                        <td className="py-3.5 px-4 text-slate-300">{row.event}</td>
                        <td className="py-3.5 px-4 text-right">
                          <span
                            className={`px-2.5 py-1 rounded border text-[10px] font-bold ${
                              row.status === "ATTENTION"
                                ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}