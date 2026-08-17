"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, Building2 } from "lucide-react";

import { api } from "@/lib/api";
import type { Business } from "@/types";
import { Button } from "@/components/ui/Button";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/Field";

const stages = ["ideation", "early", "growth", "established"];
const revenueRanges = ["pre-revenue", "under-1L", "1L-10L", "10L-1Cr", "over-1Cr"];

export default function OnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "CoreFit Studio",
    business_type: "Boutique Fitness Studio",
    industry: "Fitness & Wellness",
    description: "Premium personal training & boutique group fitness studio.",
    target_customer: "Busy professionals & local residents",
    location: "Downtown Austin",
    business_stage: "early",
    primary_goal: "Acquire 20 qualified members this month",
    website: "https://corefit.example.com",
    revenue_range: "1L-10L",
    demo_mode: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { business_type, ...payload } = form;
      await api.post<{ data: Business }>("/business", payload);
      router.push("/command-center");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-dark-950 px-6 py-12 font-sans text-slate-100 selection:bg-accent-600 selection:text-white">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent-600/20 border border-accent-500/40 flex items-center justify-center">
            <Building2 className="h-6 w-6 text-accent-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">VenturePilot Business Context</span>
        </a>
        
        <div className="rounded-2xl glass-panel p-8 shadow-2xl border border-slate-800 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Configure Your Business Context</h1>
            <p className="mt-1 text-sm text-slate-400">
              The AI CEO uses this context to analyze market positioning and formulate strategies.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <FieldError message={error || undefined} />
            <div>
              <Label>Business Name</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Business Type</Label>
                <Input value={form.business_type} onChange={(e) => set("business_type", e.target.value)} />
              </div>
              <div>
                <Label>Industry</Label>
                <Input value={form.industry} onChange={(e) => set("industry", e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Target Customer</Label>
                <Input value={form.target_customer} onChange={(e) => set("target_customer", e.target.value)} />
              </div>
              <div>
                <Label>Location / Market</Label>
                <Input value={form.location} onChange={(e) => set("location", e.target.value)} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Business Stage</Label>
                <Select value={form.business_stage} onChange={(e) => set("business_stage", e.target.value)}>
                  {stages.map((s) => (
                    <option key={s} value={s} className="bg-slate-900 text-white">{s}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Revenue Range</Label>
                <Select value={form.revenue_range} onChange={(e) => set("revenue_range", e.target.value)}>
                  {revenueRanges.map((r) => (
                    <option key={r} value={r} className="bg-slate-900 text-white">{r}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Primary Growth Objective</Label>
              <Input value={form.primary_goal} onChange={(e) => set("primary_goal", e.target.value)} />
            </div>
            <div>
              <Label>Website (Optional)</Label>
              <Input type="url" value={form.website} onChange={(e) => set("website", e.target.value)} />
            </div>
            <label className="flex items-center gap-3 text-sm text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.demo_mode}
                onChange={(e) => set("demo_mode", e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-accent-500 focus:ring-accent-500"
              />
              <span className="text-xs">Enable Demo Mode (Simulated agent tool executions flagged in audit logs)</span>
            </label>
            <Button type="submit" className="w-full bg-accent-600 hover:bg-accent-500 text-white font-semibold py-3" loading={loading}>
              Save Context & Launch Command Center
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}