"use client";

import { useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Field";
import { Settings, Shield, Cpu, Key } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/api";
import type { Business } from "@/types";

export default function SettingsPage() {
  const state = useApi(() => api.get<{ data: Business }>("/business").then((r) => r.data));
  const biz = state.data;

  const [name, setName] = useState(biz?.name || "");
  const [industry, setIndustry] = useState(biz?.industry || "");
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    try {
      await api.patch("/business", { name, industry });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Save error:", err);
    }
  }

  return (
    <AppShell>
      <header className="mb-6 border-b border-slate-800/80 pb-5">
        <div className="flex items-center gap-2 text-xs font-mono text-accent-400 uppercase tracking-widest mb-1">
          <Settings className="h-3.5 w-3.5" /> Workspace Configuration
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">System Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage business context profiles, security boundaries, and AI provider defaults.
        </p>
      </header>

      <div className="max-w-3xl space-y-8">
        <Card>
          <CardHeader title="Business Context Profile" subtitle="Used by AI CEO to contextualize strategy and task allocation." />
          <div className="space-y-4">
            <div>
              <Label>Business Name</Label>
              <Input value={name || biz?.name || ""} onChange={(e) => setName(e.target.value)} placeholder="Business Name" />
            </div>
            <div>
              <Label>Industry Sector</Label>
              <Input value={industry || biz?.industry || ""} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Fitness & Wellness, SaaS" />
            </div>
            {saved && (
              <p className="text-xs font-mono text-emerald-400">✓ Settings saved successfully.</p>
            )}
            <Button onClick={handleSave} className="bg-accent-600 hover:bg-accent-500 text-white font-semibold">
              Save Configuration
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Security & Governance Controls" />
          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span>Multi-Tenant Resource Scoping</span>
              <span className="text-emerald-400 font-mono font-bold">STRICT (ENFORCED)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span>Human Approval Gate for Sensitive Actions</span>
              <span className="text-emerald-400 font-mono font-bold">ACTIVE</span>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
