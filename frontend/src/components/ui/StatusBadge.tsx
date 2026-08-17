import type { Status } from "@/types";

const map: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-slate-800 text-slate-300 border border-slate-700" },
  running: { label: "Running", className: "bg-accent-500/10 text-accent-400 border border-accent-500/30 animate-pulse" },
  completed: { label: "Completed", className: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" },
  failed: { label: "Failed", className: "bg-rose-500/10 text-rose-400 border border-rose-500/30" },
  blocked: { label: "Blocked", className: "bg-amber-500/10 text-amber-400 border border-amber-500/30" },
  requires_approval: { label: "Needs Approval", className: "bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold" },
  active: { label: "Active", className: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold" },
  approved: { label: "Approved", className: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold" },
  rejected: { label: "Rejected", className: "bg-rose-500/10 text-rose-400 border border-rose-500/30 font-semibold" },
  planned: { label: "Planned", className: "bg-slate-800/80 text-slate-400 border border-slate-700/60 font-mono text-[10px]" },
};

export function StatusBadge({ status }: { status: Status | string }) {
  const item = map[status] || {
    label: status || "Unknown",
    className: "bg-slate-800 text-slate-300 border border-slate-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-mono uppercase tracking-wider ${item.className}`}
    >
      {item.label}
    </span>
  );
}