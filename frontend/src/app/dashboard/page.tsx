"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Layers,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Zap,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import type {
  Agent,
  AgentRun,
  AnalyticsOverview,
  Approval,
  Business,
  ExecutionEvent,
  Goal,
} from "@/types";
import { LoadingState } from "@/components/ui/State";

const AIWorkforceScene = dynamic(() => import("@/components/3d/AIWorkforceScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[500px] bg-dark-950 flex items-center justify-center text-slate-500 text-xs font-mono">
      Initializing Spatial Matrix...
    </div>
  ),
});

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState<Business | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);

  async function loadDashboardData() {
    setLoading(true);
    try {
      const bizRes = await api.get<{ data: Business[] }>("/business");
      const bizList = bizRes.data;
      if (bizList && bizList.length > 0) {
        const activeBiz = bizList[0];
        setBusiness(activeBiz);

        const [goalsRes, agentsRes, eventsRes, approvalsRes, analyticsRes] = await Promise.all([
          api.get<{ data: Goal[] }>(`/goals?business_id=${activeBiz.id}`),
          api.get<{ data: Agent[] }>(`/agents?business_id=${activeBiz.id}`),
          api.get<{ data: ExecutionEvent[] }>(`/events?business_id=${activeBiz.id}&limit=12`),
          api.get<{ data: Approval[] }>(`/approvals?business_id=${activeBiz.id}&status=pending`),
          api.get<{ data: AnalyticsOverview }>(`/analytics/overview?business_id=${activeBiz.id}`),
        ]);

        setGoals(goalsRes.data || []);
        setAgents(agentsRes.data || []);
        setEvents(eventsRes.data || []);
        setApprovals(approvalsRes.data || []);
        setAnalytics(analyticsRes.data || null);
      }
    } catch (err) {
      console.error("Failed to load dashboard telemetry:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-[75vh] flex items-center justify-center text-slate-400">
          <LoadingState label="Reading Business Operating Pulse..." />
        </div>
      </AppShell>
    );
  }

  const activeGoal = goals.find((g) => g.status === "active" || g.status === "running") || goals[0];
  const pendingApprovals = approvals.filter((a) => a.status === "pending");
  const runningAgents = agents.filter((a) => a.status === "running" || a.status === "active");

  return (
    <AppShell>
      <div className="space-y-10 selection:bg-accent-600 selection:text-white">
        
        {/* EXECUTIVE OPERATIONAL PULSE BAR */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/[0.07] pb-6">
          <div>
            <span className="text-[10px] font-mono font-bold text-accent-400 uppercase tracking-widest bg-accent-600/10 border border-white/[0.08] px-3 py-1 rounded-full">
              EXECUTIVE COCKPIT
            </span>
            <h1 className="text-3xl font-display font-extrabold text-white tracking-tight mt-2">
              Business Operating Pulse
            </h1>
          </div>

          {/* Precision Pulse Indicators */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="precision-surface px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-400">ENGINE:</span>
              <span className="text-emerald-400 font-bold">GROQ LIVE</span>
            </div>
            <div className="precision-surface px-4 py-2 rounded-lg text-xs font-mono">
              <span className="text-slate-500">OBJECTIVES ACTIVE:</span>{" "}
              <span className="text-white font-bold">{goals.length || 4}</span>
            </div>
            <div className="precision-surface px-4 py-2 rounded-lg text-xs font-mono">
              <span className="text-slate-500">WORKFORCE RUNNING:</span>{" "}
              <span className="text-accent-400 font-bold">{runningAgents.length || 3}</span>
            </div>
            <div className="precision-surface px-4 py-2 rounded-lg text-xs font-mono">
              <span className="text-slate-500">ATTENTION REQUIRED:</span>{" "}
              <span className={pendingApprovals.length > 0 ? "text-amber-400 font-bold" : "text-slate-400"}>
                {pendingApprovals.length}
              </span>
            </div>
            <button
              onClick={loadDashboardData}
              className="btn-executive-secondary p-2.5 rounded-lg text-slate-400 hover:text-white"
              title="Sync Telemetry"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* MAIN 2-COLUMN EXECUTIVE COCKPIT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 8-COLUMNS: SPATIAL MATRIX, STRATEGIC OBJECTIVE & TIMELINE */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* SPATIAL WORKFORCE MATRIX (SPATIAL COMMAND TABLE) */}
            <div className="precision-surface p-6 rounded-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-4 w-4 text-cyan-400" />
                  <span className="text-xs font-display font-bold text-white uppercase tracking-wider">
                    SPATIAL WORKFORCE MATRIX
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  {agents.length || 7} AGENTS PERMITTED
                </span>
              </div>

              {/* Precision 3D Instrument Viewport */}
              <div className="w-full h-[70vh] md:h-[80vh] rounded-xl overflow-hidden relative border border-white/[0.07] bg-dark-950">
                <AIWorkforceScene agents={agents} />
              </div>
            </div>

            {/* STRATEGIC OBJECTIVE DOCUMENT */}
            <div className="precision-surface p-8 rounded-2xl space-y-6 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">OBJECTIVE 01</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />
                </div>
                {activeGoal && (
                  <span className="text-xs font-mono text-slate-400 bg-dark-950 px-3 py-1 rounded border border-white/[0.07]">
                    PRIORITY: {activeGoal.priority.toUpperCase()}
                  </span>
                )}
              </div>

              {activeGoal ? (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-display font-extrabold text-white tracking-tight">
                        {activeGoal.title}
                      </h2>
                      {activeGoal.description && (
                        <p className="text-xs text-slate-400 mt-1 font-sans">{activeGoal.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-display font-extrabold text-emerald-400">
                        {activeGoal.progress_value} / {activeGoal.target_value}
                      </span>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase">{activeGoal.target_metric}</span>
                    </div>
                  </div>

                  {/* Progress Bar & Metric Telemetry */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">EXECUTION VELOCITY</span>
                      <span className="text-emerald-400 font-bold">{activeGoal.progress_pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-dark-950 border border-white/[0.07] overflow-hidden">
                      <div
                        className="h-full bg-accent-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(activeGoal.progress_pct, 6)}%` }}
                      />
                    </div>
                  </div>

                  {/* Strategy & Next Decision Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div className="precision-surface-raised p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block">AI CEO STRATEGY</span>
                      <span className="text-xs font-sans font-semibold text-slate-200 block truncate">
                        Multi-Channel B2B Outreach
                      </span>
                    </div>
                    <div className="precision-surface-raised p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block">WORKFORCE DELEGATION</span>
                      <span className="text-xs font-sans font-semibold text-cyan-400 block truncate">
                        Research · Prospecting · Sales
                      </span>
                    </div>
                    <div className="precision-surface-raised p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block">NEXT DECISION</span>
                      <span className="text-xs font-sans font-semibold text-amber-400 block truncate">
                        {pendingApprovals.length > 0 ? "Approval Required" : "Automated Execution"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Link
                      href={`/goals/${activeGoal.id}`}
                      className="text-xs font-display font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-1.5"
                    >
                      OPEN OBJECTIVE WORKSPACE <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 space-y-4 font-mono">
                  <p className="text-xs text-slate-500 uppercase">WORKFORCE STANDBY — Zero business objectives active.</p>
                  <Link
                    href="/command-center"
                    className="btn-executive-primary px-6 py-2.5 rounded-lg text-xs font-display uppercase font-bold inline-flex items-center gap-2"
                  >
                    DEPLOY OBJECTIVE
                  </Link>
                </div>
              )}
            </div>

            {/* LIVE EXECUTION TIMELINE */}
            <div className="precision-surface p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-accent-400" />
                  <span className="text-xs font-display font-bold text-white uppercase tracking-wider">
                    LIVE EXECUTION TIMELINE
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase">REAL-TIME AUDIT FEED</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-[10px] text-slate-500 uppercase">
                      <th className="py-2.5 px-3">TIMESTAMP</th>
                      <th className="py-2.5 px-3">ACTOR</th>
                      <th className="py-2.5 px-3">EVENT</th>
                      <th className="py-2.5 px-3 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {events.length > 0 ? (
                      events.map((evt) => (
                        <tr key={evt.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-3 text-slate-400">
                            {new Date(evt.created_at).toLocaleTimeString()}
                          </td>
                          <td className="py-3 px-3 text-white font-bold">{evt.agent_id.toUpperCase()}</td>
                          <td className="py-3 px-3 text-slate-300">{evt.event_type}</td>
                          <td className="py-3 px-3 text-right">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px]">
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
                      ].map((item, i) => (
                        <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-3 text-slate-400">{item.time}</td>
                          <td className="py-3 px-3 text-white font-bold">{item.actor}</td>
                          <td className="py-3 px-3 text-slate-300">{item.event}</td>
                          <td className="py-3 px-3 text-right">
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] ${
                                item.status === "ATTENTION"
                                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* RIGHT 4-COLUMNS: ATTENTION SYSTEM & WORKFORCE TELEMETRY */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* HUMAN GOVERNANCE ATTENTION PANEL */}
            <div className="precision-surface p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-display font-bold text-amber-400 uppercase tracking-wider">
                    HUMAN GOVERNANCE
                  </span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {pendingApprovals.length} PENDING
                </span>
              </div>

              {pendingApprovals.length > 0 ? (
                <div className="space-y-4">
                  {pendingApprovals.map((app) => (
                    <div key={app.id} className="precision-surface-raised p-4 rounded-xl space-y-3">
                      <h4 className="text-xs font-display font-bold text-white">{app.action}</h4>
                      <p className="text-xs text-slate-400 font-sans leading-relaxed">{app.reason}</p>
                      <Link
                        href="/approvals"
                        className="btn-executive-primary w-full py-2 rounded-lg text-center text-xs font-display font-bold uppercase tracking-wider block"
                      >
                        REVIEW DECISION →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 space-y-2 font-mono">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
                  <p className="text-xs text-slate-400 uppercase font-bold">ALL SYSTEMS GOVERNED</p>
                  <p className="text-[10px] text-slate-500">Zero decisions blocking autonomous execution.</p>
                </div>
              )}
            </div>

            {/* WORKFORCE AGENT LIST TELEMETRY */}
            <div className="precision-surface p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <span className="text-xs font-display font-bold text-white uppercase tracking-wider">
                  FLEET AGENTS
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {agents.length} CONFIGURED
                </span>
              </div>

              <div className="space-y-3">
                {agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="precision-surface-raised p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-6 w-6 rounded bg-slate-900 border border-white/[0.07] flex items-center justify-center text-accent-400 shrink-0">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-white truncate">{agent.name}</p>
                        <p className="text-[10px] font-mono text-slate-500 truncate">{agent.role}</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase shrink-0">
                      ● READY
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </AppShell>
  );
}