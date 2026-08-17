"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  Network,
  ShieldCheck,
  Rocket,
  LogOut,
} from "lucide-react";

import { api, setAccessToken } from "@/lib/api";
import type { MeData } from "@/types";
import { LoadingState } from "@/components/ui/State";

const navGroups = [
  {
    group: "COMMAND",
    items: [
      { href: "/command-center", label: "Command Center", icon: Network },
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    ],
  },
  {
    group: "OPERATIONS",
    items: [
      { href: "/goals", label: "Goals", icon: Rocket },
      { href: "/execution-log", label: "Execution Stream", icon: ListChecks },
    ],
  },
  {
    group: "GOVERNANCE",
    items: [
      { href: "/approvals", label: "Approvals", icon: ShieldCheck },
    ],
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ data: MeData }>("/auth/me")
      .then((res) => setMe(res.data))
      .catch(() => {
        setAccessToken(null);
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center text-slate-400">
        <LoadingState label="Connecting to AI Workforce Engine..." />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-dark-950 text-slate-100 font-sans selection:bg-accent-600 selection:text-white">
      
      {/* Precision Instrument Sidebar */}
      <aside className="w-60 shrink-0 border-r border-white/[0.07] bg-dark-900 flex flex-col justify-between select-none">
        <div>
          {/* Logo Header */}
          <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-5 py-4">
            <div className="h-8 w-8 rounded-lg bg-accent-600/20 border border-white/[0.1] flex items-center justify-center">
              <Rocket className="h-4 w-4 text-accent-400" />
            </div>
            <div>
              <span className="font-display font-extrabold tracking-tight text-white text-base">VenturePilot</span>
              <span className="block text-[9px] text-accent-400 font-mono tracking-wider uppercase font-semibold">AI OPERATING SYSTEM</span>
            </div>
          </div>

          {/* Active Business Context */}
          {me?.businesses && me.businesses.length > 0 && (
            <div className="mx-3.5 my-3 p-2.5 rounded-lg precision-surface text-xs font-mono">
              <span className="text-slate-500 block text-[9px] uppercase font-bold">ACTIVE WORKSPACE</span>
              <span className="font-bold text-slate-200 truncate block mt-0.5 text-xs">{me.businesses[0].name}</span>
            </div>
          )}

          {/* Grouped Nav */}
          <nav className="space-y-4 px-3 py-2">
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <span className="px-2.5 text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">{group.group}</span>
                <div className="space-y-0.5 pt-1">
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-sans font-semibold transition-all ${
                          active
                            ? "bg-accent-600/20 text-white border border-accent-500/40 shadow-sm"
                            : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
                        }`}
                      >
                        <item.icon className={`h-4 w-4 ${active ? "text-accent-400" : "text-slate-500"}`} />
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* System & AI Telemetry Footer */}
        <div className="border-t border-white/[0.07] p-3.5 space-y-3 bg-dark-950/60">
          <div className="p-2.5 rounded-lg precision-surface text-[11px] font-mono space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 uppercase">AI ENGINE</span>
              <span className="text-emerald-400 font-bold">● GROQ LIVE</span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">llama-3.3-70b-versatile</div>
          </div>

          <div className="flex items-center justify-between pt-1 font-mono">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-200">{me?.user.full_name || me?.user.email}</p>
              <p className="truncate text-[10px] text-slate-500">Founder / Owner</p>
            </div>
            <button
              onClick={() => {
                setAccessToken(null);
                router.replace("/");
              }}
              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-white/[0.05] rounded-lg transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}