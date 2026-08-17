"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  Target,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RefreshCw,
  Zap,
  Activity,
  Bot,
  Layers,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import { LoadingState } from "@/components/ui/State";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { Goal } from "@/types";

export default function GoalsPage() {
  const state = useApi(() => api.get<{ data: Goal[] }>("/goals").then((r) => r.data));
  const rawGoals = state.data || [];

  // Interactive Filter & Search States
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);

  // Filtered Goals
  const goals = rawGoals.filter((g) => {
    const matchesFilter =
      activeFilter === "all" ? true : g.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch =
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.description && g.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const toggleExpand = (id: string) => {
    setExpandedGoalId((prev) => (prev === id ? null : id));
  };

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-8 selection:bg-accent-600 selection:text-white">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.07] pb-6">
          <div>
            <span className="text-[10px] font-mono font-bold text-accent-400 uppercase tracking-widest bg-accent-600/10 border border-white/[0.08] px-3 py-1 rounded-full">
              STRATEGIC DIRECTIVES
            </span>
            <h1 className="text-3xl font-display font-extrabold text-white tracking-tight mt-2">
              Business Objectives
            </h1>
            <p className="mt-1 text-xs text-slate-400 font-sans">
              Formulated goals and execution roadmaps managed by your AI CEO workforce.
            </p>
          </div>
          <Link
            href="/command-center"
            className="btn-executive-primary px-5 py-2.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> DEPLOY OBJECTIVE
          </Link>
        </header>

        {/* INTERACTIVE SEARCH & FILTER TOOLBAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 precision-surface p-4 rounded-2xl">
          {/* Real-time Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search strategic objectives by keyword..."
              className="w-full pl-10 pr-4 py-2 bg-dark-950 border border-white/[0.08] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-accent-400 transition-colors"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-dark-950 rounded-xl border border-white/[0.08] text-xs font-mono">
            {["all", "active", "running", "completed"].map((tab) => (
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
          <LoadingState label="Reading strategic objectives..." />
        ) : goals.length === 0 ? (
          <div className="precision-surface p-12 rounded-2xl text-center space-y-4 font-mono">
            <Target className="h-8 w-8 text-accent-400 mx-auto opacity-80" />
            <h3 className="text-sm font-bold text-white uppercase">
              {searchQuery || activeFilter !== "all" ? "NO MATCHING OBJECTIVES FOUND" : "WORKFORCE STANDBY"}
            </h3>
            <p className="text-xs text-slate-400 font-sans max-w-md mx-auto">
              {searchQuery || activeFilter !== "all"
                ? "Try adjusting your search criteria or active status filter."
                : "No business objectives are currently executing. Deploy an objective to trigger AI CEO strategy formulation."}
            </p>
            <Link
              href="/command-center"
              className="btn-executive-primary px-6 py-2.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider inline-block"
            >
              DEPLOY FIRST OBJECTIVE
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {goals.map((g, idx) => {
              const isExpanded = expandedGoalId === g.id;
              return (
                <div
                  key={g.id}
                  className="precision-surface p-6 md:p-8 rounded-2xl space-y-6 cursor-pointer group"
                >
                  {/* OBJECTIVE NUMBER & TITLE */}
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-white/[0.07] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                          OBJECTIVE {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />
                      </div>
                      <h3 className="text-xl font-display font-extrabold text-white tracking-tight mt-1 group-hover:text-accent-300 transition-colors">
                        {g.title}
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-2xl font-extrabold text-emerald-400">
                        {g.progress_value} / {g.target_value}
                      </span>
                      <span className="block text-[10px] text-slate-500 uppercase">{g.target_metric}</span>
                    </div>
                  </div>

                  {g.description && (
                    <p className="text-xs text-slate-300 font-sans leading-relaxed precision-surface-raised p-4 rounded-xl">
                      {g.description}
                    </p>
                  )}

                  {/* STRATEGY & METRIC DIRECTIVES GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-mono bg-dark-950 p-4 rounded-xl border border-white/[0.07]">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">AI CEO STRATEGY</span>
                      <span className="text-slate-200 font-bold font-sans">Autonomous B2B Pipeline</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">FLEET WORKFORCE</span>
                      <span className="text-cyan-400 font-bold">Research · Prospecting · Sales</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">EXECUTION VELOCITY</span>
                      <span className="text-emerald-400 font-bold">{g.progress_pct}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">STATUS</span>
                      <span className="text-accent-400 font-bold uppercase">{g.status}</span>
                    </div>
                  </div>

                  {/* EXPANDABLE STRATEGY DRAWER */}
                  {isExpanded && (
                    <div className="precision-surface-raised p-6 rounded-xl space-y-4 border border-white/[0.1] text-xs font-mono">
                      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                        <span className="text-white font-bold uppercase flex items-center gap-2">
                          <Activity className="h-4 w-4 text-accent-400" />
                          AI CEO DEEP TELEMETRY & WORKFORCE ALLOCATION
                        </span>
                        <span className="text-[10px] text-emerald-400 font-bold">● LIVE STRATEGY ENGINE</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-3 bg-dark-950 rounded-lg space-y-1">
                          <span className="text-[10px] text-slate-500 uppercase block">RECOMMENDED TACTIC</span>
                          <span className="text-white font-semibold block">Multi-Touch Email & LinkedIn Enrichment</span>
                        </div>
                        <div className="p-3 bg-dark-950 rounded-lg space-y-1">
                          <span className="text-[10px] text-slate-500 uppercase block">RISK ASSESSMENT</span>
                          <span className="text-amber-400 font-bold block">LOW — 1 Governance Approval Gate</span>
                        </div>
                        <div className="p-3 bg-dark-950 rounded-lg space-y-1">
                          <span className="text-[10px] text-slate-500 uppercase block">TARGET TIMELINE</span>
                          <span className="text-cyan-400 font-bold block">{g.timeframe_days || 30} DAYS</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE ACTION BAR */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
                    <button
                      onClick={() => toggleExpand(g.id)}
                      className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      <span>{isExpanded ? "HIDE DEEP STRATEGY" : "EXPAND DEEP STRATEGY"}</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => alert(`Triggering workforce execution run for: ${g.title}`)}
                        className="btn-executive-secondary px-3.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5"
                      >
                        <Zap className="h-3.5 w-3.5 text-amber-400" />
                        RUN WORKFORCE
                      </button>

                      <Link
                        href={`/goals/${g.id}`}
                        className="btn-executive-primary px-4 py-1.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                      >
                        OPEN WORKSPACE <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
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
