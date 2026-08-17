"use client";

import { useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState } from "@/components/ui/State";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { Agent } from "@/types";
import { Users, Cpu, Search, ChevronDown, ChevronUp, Wrench, Shield, Play, Pause } from "lucide-react";

export default function AgentsPage() {
  const state = useApi(() => api.get<{ data: Agent[] }>("/agents").then((r) => r.data));
  const rawAgents = state.data || [];

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);

  const agents = rawAgents.filter((a) => {
    const matchesFilter =
      activeFilter === "all" ? true : a.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch =
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.purpose && a.purpose.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-8 selection:bg-accent-600 selection:text-white">
        
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/[0.07] pb-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-accent-400 uppercase tracking-widest bg-accent-600/10 border border-white/[0.08] px-3 py-1 rounded-full w-fit mb-2">
              <Users className="h-3.5 w-3.5" /> Workforce Registry
            </div>
            <h1 className="text-3xl font-display font-extrabold tracking-tight text-white">
              Autonomous Agent Fleet
            </h1>
            <p className="mt-1 text-xs text-slate-400 font-sans">
              Active and planned agent units operating under the AI CEO orchestrator.
            </p>
          </div>
        </header>

        {/* INTERACTIVE SEARCH & FILTER TOOLBAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 precision-surface p-4 rounded-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search agents by role, name, or tool capabilities..."
              className="w-full pl-10 pr-4 py-2 bg-dark-950 border border-white/[0.08] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-accent-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-dark-950 rounded-xl border border-white/[0.08] text-xs font-mono">
            {["all", "running", "active", "planned"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-lg uppercase transition-all ${
                  activeFilter === tab
                    ? "bg-accent-600/30 text-accent-300 font-bold border border-white/[0.1]"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {state.loading ? (
          <LoadingState label="Loading agent workforce..." />
        ) : agents.length === 0 ? (
          <div className="precision-surface p-12 rounded-2xl text-center space-y-3 font-mono">
            <Cpu className="h-8 w-8 text-accent-400 mx-auto opacity-80" />
            <h3 className="text-sm font-bold text-white uppercase">NO MATCHING AGENTS</h3>
            <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
              Try adjusting your search terms or active status filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {agents.map((a) => {
              const isExpanded = expandedAgentId === a.id;
              return (
                <div key={a.id} className="precision-surface p-6 rounded-2xl space-y-5 flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-dark-950 border border-white/[0.08] flex items-center justify-center text-accent-400 group-hover:border-accent-400/40 transition-colors">
                          <Cpu className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-display font-extrabold text-white tracking-tight group-hover:text-accent-300 transition-colors">
                            {a.name}
                          </h3>
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                            ROLE: {a.role}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>

                    <p className="text-xs text-slate-300 font-sans leading-relaxed precision-surface-raised p-4 rounded-xl">
                      {a.purpose}
                    </p>

                    <div className="p-3.5 rounded-xl bg-dark-950 border border-white/[0.07] space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Shield className="h-3.5 w-3.5 text-cyan-400" /> Permission Scope
                        </span>
                        <span className="text-cyan-400 font-bold uppercase">{a.permission_scope}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Wrench className="h-3.5 w-3.5 text-emerald-400" /> Permitted Tools
                        </span>
                        <span className="text-emerald-400 font-bold">{a.allowed_tools.length} Tools</span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="precision-surface-raised p-4 rounded-xl space-y-2 font-mono text-xs border border-white/[0.1]">
                        <span className="text-[10px] text-slate-500 uppercase block font-bold">TOOLSET LISTING</span>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {a.allowed_tools.map((t) => (
                            <span key={t} className="px-2 py-1 rounded bg-dark-950 text-slate-300 border border-white/[0.08] text-[11px]">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.07]">
                    <button
                      onClick={() => setExpandedAgentId(isExpanded ? null : a.id)}
                      className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      <span>{isExpanded ? "HIDE DETAILS" : "INSPECT TOOLSET"}</span>
                    </button>

                    <button
                      onClick={() => alert(`Simulating diagnostic test for agent: ${a.name}`)}
                      className="btn-executive-secondary px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5"
                    >
                      <Play className="h-3 w-3 text-emerald-400" /> RUN TEST
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
