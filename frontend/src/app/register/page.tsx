"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot } from "lucide-react";

import { api, setAccessToken } from "@/lib/api";
import type { AuthResponseData } from "@/types";
import { Button } from "@/components/ui/Button";
import { FieldError, Input, Label } from "@/components/ui/Field";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<{ data: AuthResponseData }>("/auth/register", {
        full_name: fullName,
        email,
        password,
      }, false);
      setAccessToken(res.data.access_token);
      router.push("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-dark-950 px-6 font-sans text-slate-100 selection:bg-accent-600 selection:text-white">
      <div className="w-full max-w-md">
        <a href="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent-600/20 border border-accent-500/40 flex items-center justify-center">
            <Bot className="h-6 w-6 text-accent-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">VenturePilot AI</span>
        </a>
        <div className="rounded-2xl glass-panel p-8 shadow-2xl border border-slate-800">
          <h1 className="text-2xl font-extrabold text-white">Build Your AI Workforce</h1>
          <p className="mt-1 text-sm text-slate-400">Set up your business operating system in minutes.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <FieldError message={error || undefined} />
            <div>
              <Label>Full Name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Alex Mercer" required />
            </div>
            <div>
              <Label>Email Address</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@business.com" required />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            </div>
            <Button type="submit" className="w-full bg-accent-600 hover:bg-accent-500 text-white font-semibold py-3" loading={loading}>
              Create Account
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-accent-400 hover:text-accent-300">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}