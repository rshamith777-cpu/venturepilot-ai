"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Layers,
  PlayCircle,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FieldError, Input, Label } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState, EmptyState } from "@/components/ui/State";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { AIStatus, Agent, AgentRun, AnalyticsOverview, Approval, Decision, Goal } from "@/types";
import dynamic from "next/dynamic";
import { useExecutionFeed } from "@/hooks/useExecutionFeed";

const AIWorkforceScene = dynamic(() => import("@/components/3d/AIWorkforceScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-dark-950 flex items-center justify-center text-xs font-mono text-slate-500">
      Loading 3D Matrix...
    </div>
  ),
});

export default function CommandCenterPage() {
  const agentsState = useApi(() => api.get<{ data: Agent[] }>("/agents").then((r) => r.data));
  const runsState = useApi(() => api.get<{ data: AgentRun[] }>("/agent-runs?limit=10").then((r) => r.data));
  const approvalsState = useApi(() => api.get<{ data: Approval[] }>("/approvals?status=pending").then((r) => r.data));
  const pendingApprovals = approvalsState.data || [];

  return (
    <AppShell>
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-accent-400 uppercase tracking-widest mb-1">
            <Sparkles className="h-3.5 w-3.5" /> AI CEO Command Center
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Autonomous Operations Control</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time visual workforce status, AI CEO strategy, execution timeline, and human approval gate.
          </p>
        </div>
      </header>

      {/* PENDING APPROVAL GATE BANNER (When approval requested) */}
      {pendingApprovals.length > 0 && (
        <div className="mb-6 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 p-5 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <ShieldAlert className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold uppercase text-amber-400 tracking-wider">Approval Required</span>
              <h3 className="text-base font-bold text-white mt-0.5">{pendingApprovals[0].action}</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">{pendingApprovals[0].reason}</p>
            </div>
          </div>
          <a
            href="/approvals"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/25 transition-all shrink-0"
          >
            Review & Sign Off →
          </a>
        </div>
      )}

      {/* 3D Workforce Operations View synced with Real Backend API State */}
      <div className="mb-8 rounded-2xl glass-panel-glow p-6 relative overflow-hidden border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-accent-400 animate-pulse" />
            <h2 className="text-base font-bold text-white">Live 3D Workforce Matrix</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400">API Synced</span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Engine Online
            </span>
          </div>
        </div>
        <div className="h-[65vh] md:h-[75vh] w-full rounded-xl overflow-hidden relative">
          <AIWorkforceScene agents={agentsState.data || []} agentRuns={runsState.data || []} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <NewGoalCard />
          <StrategyCard />
          <AgentsCard agents={agentsState.data || []} loading={agentsState.loading} />
          <DecisionCard />
        </div>

        <div className="space-y-8">
          <AICEOStatusPanel />
          <PendingApprovalsCard approvals={pendingApprovals} />
          <MetricsCard />
        </div>
      </div>
    </AppShell>
  );
}

function NewGoalCard() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [targetValue, setTargetValue] = useState("10");
  const [targetMetric, setTargetMetric] = useState("clients");
  const [timeframe, setTimeframe] = useState("30 days");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const presetPrompts = [
    {
      label: "B2B Lead Generation",
      title: "Acquire 50 qualified B2B enterprise clients",
      metric: "clients",
      value: "50",
      timeframe: "30 days",
      desc: "Automate multi-channel outreach and lead scoring across target B2B segments.",
    },
    {
      label: "Revenue Acceleration",
      title: "Scale monthly recurring revenue to ₹10,00,000",
      metric: "INR MRR",
      value: "1000000",
      timeframe: "60 days",
      desc: "Optimize conversion funnels, reduce sales cycles, and launch targeted ad copy.",
    },
    {
      label: "Customer Retention",
      title: "Reduce churn rate to under 2.5%",
      metric: "pct churn",
      value: "2.5",
      timeframe: "45 days",
      desc: "Audit customer product health scores and deploy automated re-engagement workflows.",
    },
  ];

  async function createGoal() {
    if (!title.trim()) {
      setError("Please enter a goal title or directive.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<{ data: Goal }>("/goals", {
        title,
        target_value: parseFloat(targetValue) || 1,
        target_metric: targetMetric || "metric",
        timeframe: timeframe || "30 days",
        description,
        priority: "high",
      });
      router.push(`/goals/${res.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create goal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Deploy New Business Goal"
        subtitle="Type any custom executive prompt or pick a preset template to trigger autonomous strategy."
      />
      <FieldError message={error || undefined} />
      
      {/* Preset Royal Prompt Chips */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Executive Prompts</span>
          <button
            type="button"
            onClick={() => {
              setTitle("");
              setTargetValue("");
              setTargetMetric("");
              setTimeframe("");
              setDescription("");
            }}
            className="text-[10px] font-mono text-slate-500 hover:text-accent-400 underline"
          >
            Clear Form
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {presetPrompts.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setTitle(p.title);
                setTargetMetric(p.metric);
                setTargetValue(p.value);
                setTimeframe(p.timeframe);
                setDescription(p.desc);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-accent-500/50 hover:bg-slate-900 text-xs font-mono text-slate-300 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Sparkles className="h-3 w-3 text-amber-400" />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Goal Title & Executive Directive</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Launch outreach campaign for Q3 SaaS targets"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Target Value</Label>
            <Input value={targetValue} onChange={(e) => setTargetValue(e.target.value)} placeholder="e.g. 50" />
          </div>
          <div>
            <Label>Metric</Label>
            <Input value={targetMetric} onChange={(e) => setTargetMetric(e.target.value)} placeholder="e.g. leads" />
          </div>
          <div>
            <Label>Timeframe</Label>
            <Input value={timeframe} onChange={(e) => setTimeframe(e.target.value)} placeholder="e.g. 30 days" />
          </div>
        </div>
        <div>
          <Label>Operational Directive Description</Label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Focus on B2B founders with >$1M ARR"
          />
        </div>
        <Button onClick={createGoal} loading={loading} className="w-full bg-accent-600 hover:bg-accent-500 text-white font-semibold py-3">
          <BrainCircuit className="h-4 w-4" /> Formulate Strategy & Trigger Workforce
        </Button>
      </div>
    </Card>
  );
}

function StrategyCard() {
  const state = useApi(() => api.get<{ data: Goal[] }>("/goals").then((r) => r.data));
  const goals = state.data || [];

  if (state.loading) return <LoadingState label="Loading active strategy..." />;

  const goal = goals[0];

  return (
    <Card>
      <CardHeader title="Current Business Goal & Plan" subtitle="Latest active goal." />
      {!goal ? (
        <EmptyState
          title="No Active Business Goal"
          description="Deploy a goal above to generate an autonomous strategy."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <h4 className="text-base font-bold text-white">{goal.title}</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Target: {goal.target_value} {goal.target_metric} · {goal.timeframe || "30 days"}
              </p>
            </div>
            <StatusBadge status={goal.status} />
          </div>
          <a
            href={`/goals/${goal.id}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-accent-400 hover:text-accent-300 transition-colors"
          >
            Open Execution Workspace & Run Pipeline →
          </a>
        </div>
      )}
    </Card>
  );
}

function AgentsCard({ agents, loading }: { agents: Agent[]; loading: boolean }) {
  return (
    <Card>
      <CardHeader title="Agent Registry" subtitle="Active and capability-planned workforce agents." />
      {loading ? (
        <LoadingState label="Loading agents..." />
      ) : (
        <div className="divide-y divide-slate-800/80">
          {agents.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{a.name}</p>
                <p className="truncate text-xs text-slate-400">{a.purpose}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function DecisionCard() {
  const state = useApi(() =>
    api.get<{ data: Decision | null }>("/decisions/latest").then((r) => r.data),
  );
  const decision = state.data;

  return (
    <Card>
      <CardHeader title="Latest AI CEO Decision" subtitle="Evaluated by decision engine." />
      {state.loading ? (
        <LoadingState label="Loading decision..." />
      ) : !decision ? (
        <EmptyState
          title="No Decisions Recorded"
          description="Run execution on a goal to trigger an AI CEO decision."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wide">
            <BrainCircuit className="h-4 w-4" />
            <span>Action Type: {decision.action_type}</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">{decision.rationale}</p>
          {decision.recommended_next_action && (
            <div className="rounded-xl bg-accent-600/10 border border-accent-500/30 p-4">
              <p className="text-xs font-semibold text-accent-400 uppercase tracking-wide">Recommended Action</p>
              <p className="mt-1 text-sm text-slate-100 font-medium">{decision.recommended_next_action}</p>
            </div>
          )}
          {decision.requires_approval && (
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
              <ShieldAlert className="h-4 w-4 shrink-0" /> Paused at Approval Gate — Human approval required.
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function AICEOStatusPanel() {
  const aiState = useApi(() =>
    api.get<{ data: AIStatus }>("/ai/status").then((r) => r.data),
  );
  const ai = aiState.data;

  const providerName = (ai?.provider || "fallback").toUpperCase();

  return (
    <Card>
      <CardHeader title="AI Engine Status" />
      {aiState.loading ? (
        <LoadingState label="Checking active engine..." />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Active Engine</span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${
              ai?.configured
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/20"
                : "bg-amber-500/10 text-amber-400 border-amber-500/30 font-mono"
            }`}>
              ● {providerName} {ai?.mode === "live" ? "LIVE" : "FALLBACK"}
            </span>
          </div>
          {ai?.model && (
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Model</span>
              <span className="text-accent-400 font-semibold">{ai.model}</span>
            </div>
          )}
          <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800">{ai?.message}</p>
        </div>
      )}
    </Card>
  );
}

function PendingApprovalsCard({ approvals }: { approvals: Approval[] }) {
  return (
    <Card>
      <CardHeader
        title="Approval Queue"
        right={<span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-400 border border-amber-500/30">{approvals.length}</span>}
      />
      {approvals.length === 0 ? (
        <EmptyState title="No Approvals Pending" description="High-risk actions pause here for sign-off." />
      ) : (
        <div className="space-y-3">
          {approvals.map((a) => (
            <div key={a.id} className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
              <p className="text-sm font-semibold text-white">{a.action}</p>
              <p className="text-xs text-slate-400">{a.reason}</p>
              <a href="/approvals" className="inline-block text-xs font-semibold text-accent-400 hover:text-accent-300 pt-1">
                Review & Sign Off →
              </a>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function MetricsCard() {
  const state = useApi(() =>
    api.get<{ data: AnalyticsOverview }>("/analytics/overview").then((r) => r.data),
  );
  const m = state.data;
  return (
    <Card>
      <CardHeader title="Operational Metrics" />
      {state.loading ? (
        <LoadingState label="Computing..." />
      ) : !m ? (
        <EmptyState title="No metrics calculated" />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Metric label="Agent Runs" value={m.agent_runs} />
          <Metric label="Tool Calls" value={m.tool_calls} />
          <Metric label="Tasks Done" value={m.completed_tasks} />
          <Metric label="Automation Rate" value={`${Math.round((m.ai_automation_rate || 0) * 100)}%`} />
        </div>
      )}
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5">
      <p className="text-xs text-slate-400 font-mono">{label}</p>
      <p className="mt-1 text-xl font-bold text-white tracking-tight">{value}</p>
    </div>
  );
}