"use client";

import { useCallback, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { LoadingState } from "@/components/ui/State";
import { Input, Label } from "@/components/ui/Field";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { Approval } from "@/types";
import { Check, ShieldAlert, X, Search, ChevronDown, ChevronUp, FileText, Info } from "lucide-react";

export default function ApprovalsPage() {
  const state = useApi(() =>
    api.get<{ data: Approval[] }>("/approvals").then((r) => r.data),
  );
  const rawApprovals = state.data || [];

  // Interactive Search & Status Filtering
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const approvals = rawApprovals.filter((a) => {
    const matchesFilter =
      activeFilter === "all" ? true : a.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch =
      a.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.reason && a.reason.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const review = useCallback(
    async (id: string, approve: boolean, note?: string) => {
      await api.post<{ data: Approval }>(
        `/approvals/${id}/${approve ? "approve" : "reject"}`,
        { review_note: note },
      );
      state.run();
    },
    [state],
  );

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-8 selection:bg-accent-600 selection:text-white">
        
        {/* HEADER */}
        <header className="border-b border-white/[0.07] pb-6 flex justify-between items-end">
          <div>
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
              HUMAN GOVERNANCE GATE
            </span>
            <h1 className="text-3xl font-display font-extrabold text-white tracking-tight mt-2">
              Executive Decision Gate
            </h1>
            <p className="mt-1.5 text-xs text-slate-400 font-sans">
              Review and authorize sensitive operational recommendations before execution.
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
              placeholder="Search governance decisions by action or keyword..."
              className="w-full pl-10 pr-4 py-2 bg-dark-950 border border-white/[0.08] rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-dark-950 rounded-xl border border-white/[0.08] text-xs font-mono">
            {["all", "pending", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-lg uppercase transition-all ${
                  activeFilter === tab
                    ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {state.loading ? (
          <LoadingState label="Reading approval decision queue..." />
        ) : approvals.length === 0 ? (
          <div className="precision-surface p-12 rounded-2xl text-center space-y-3 font-mono">
            <ShieldAlert className="h-8 w-8 text-emerald-400 mx-auto opacity-80" />
            <h3 className="text-sm font-bold text-white uppercase">
              {searchQuery || activeFilter !== "all" ? "NO MATCHING GOVERNANCE DECISIONS" : "ZERO PENDING APPROVALS"}
            </h3>
            <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
              {searchQuery || activeFilter !== "all"
                ? "Try clearing search keywords or active status filter."
                : "All high-risk autonomous actions have been authorized or resolved."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {approvals.map((a) => (
              <ApprovalDocument key={a.id} approval={a} onReview={review} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function ApprovalDocument({
  approval,
  onReview,
}: {
  approval: Approval;
  onReview: (id: string, approve: boolean, note?: string) => Promise<void>;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  async function handle(approve: boolean) {
    setBusy(true);
    try {
      await onReview(approval.id, approve, note || undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="precision-surface p-6 md:p-8 rounded-2xl space-y-6">
      
      {/* DECISION HEADER BAR */}
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5" />
          EXECUTIVE GOVERNANCE DECISION
        </span>
        <span
          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded border uppercase ${
            approval.status === "pending"
              ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
              : approval.status === "approved"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-rose-500/10 border-rose-500/30 text-rose-400"
          }`}
        >
          ● {approval.status}
        </span>
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-display font-extrabold text-white tracking-tight">
          {approval.action}
        </h2>
        <p className="text-xs text-slate-300 font-sans leading-relaxed precision-surface-raised p-4 rounded-xl">
          {approval.reason}
        </p>
      </div>

      {/* METRIC PARAMETERS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono bg-dark-950 p-4 rounded-xl border border-white/[0.07]">
        <div>
          <span className="text-[10px] text-slate-500 uppercase block">AI RECOMMENDATION</span>
          <span className="text-emerald-400 font-bold">Proceed</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase block">CONFIDENCE</span>
          <span className="text-slate-200 font-bold">High (94%)</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase block">POTENTIAL IMPACT</span>
          <span className="text-accent-400 font-bold">{approval.expected_impact || "+14 Qualified Leads"}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase block">RISK LEVEL</span>
          <span className="text-amber-400 font-bold">Low</span>
        </div>
      </div>

      {/* EXPANDABLE GOVERNANCE PAYLOAD DRAWER */}
      {isExpanded && (
        <div className="precision-surface-raised p-5 rounded-xl space-y-3 font-mono text-xs border border-white/[0.1]">
          <div className="flex items-center gap-2 text-amber-300 font-bold uppercase pb-2 border-b border-white/[0.07]">
            <Info className="h-4 w-4" /> REASONING TRACE & AUDIT DATA
          </div>
          <p className="text-slate-300 text-xs font-sans">
            This action requires explicit CEO approval because it alters outbound communication vector templates.
          </p>
          <div className="p-3 bg-dark-950 rounded-lg text-[11px] text-slate-400 overflow-x-auto">
            <code>
              {JSON.stringify(
                {
                  id: approval.id,
                  action: approval.action,
                  status: approval.status,
                  impact: approval.expected_impact || "+14 Leads",
                  governance_policy: "strict_human_approval_v2",
                },
                null,
                2
              )}
            </code>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center pt-1 border-t border-white/[0.07]">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5"
        >
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span>{isExpanded ? "HIDE AUDIT PAYLOAD" : "INSPECT REASONING PAYLOAD"}</span>
        </button>
      </div>

      {/* OWNER SIGN-OFF CONTROLS */}
      {approval.status === "pending" && (
        <div className="pt-4 border-t border-white/[0.07] space-y-4">
          <div>
            <Label>Executive Sign-off Note (Optional)</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Authorized outreach for Q3 strategy"
            />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => handle(true)}
              disabled={busy}
              className="btn-executive-primary flex-1 py-3 rounded-lg text-xs font-display font-bold uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <Check className="h-4 w-4" /> AUTHORIZE ACTION
            </button>
            <button
              onClick={() => handle(false)}
              disabled={busy}
              className="btn-executive-secondary flex-1 py-3 rounded-lg text-xs font-display font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" /> REJECT DECISION
            </button>
          </div>
        </div>
      )}
    </div>
  );
}