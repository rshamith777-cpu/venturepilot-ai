"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Layers,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

import dynamic from "next/dynamic";

const AIWorkforceScene = dynamic(() => import("@/components/3d/AIWorkforceScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-dark-950 flex items-center justify-center text-xs font-mono text-slate-500">
      Initializing Precision Instrument...
    </div>
  ),
});

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  // Restrained continuous scroll transforms
  const videoOpacity = useTransform(scrollYProgress, [0, 0.4, 0.8], [0.35, 0.2, 0.05]);
  const navBg = useTransform(scrollYProgress, [0, 0.08], ["rgba(7, 10, 20, 0.4)", "rgba(13, 19, 38, 0.85)"]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.96]);

  return (
    <main ref={containerRef} className="min-h-screen bg-dark-950 text-slate-100 selection:bg-accent-600 selection:text-white font-sans overflow-x-hidden relative">

      {/* Atmospheric Background Video (Restrained Overlay) */}
      <motion.div style={{ opacity: videoOpacity }} className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          className="w-full h-full object-cover opacity-40 mix-blend-screen filter saturate-50 contrast-125"
        >
          <source src="/VenturePilot_AI_background_8K.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-dark-950/80 via-dark-950/60 to-dark-950" />
      </motion.div>

      {/* Navigation Header */}
      <motion.header
        style={{ backgroundColor: navBg }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-white/[0.07] px-6 py-4 transition-colors"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-accent-600/20 border border-white/[0.1] flex items-center justify-center">
              <Bot className="h-4 w-4 text-accent-400" />
            </div>
            <span className="text-lg font-display font-extrabold tracking-tight text-white">
              VenturePilot <span className="text-accent-500 font-mono text-xs">AI</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-xs font-display uppercase tracking-widest text-slate-400">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="#workforce" className="hover:text-white transition-colors">Workforce</a>
            <a href="#command-center" className="hover:text-white transition-colors">Command Center</a>
            <a href="#governance" className="hover:text-white transition-colors">Governance</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-xs font-display uppercase tracking-wider text-slate-400 hover:text-white transition-colors px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="btn-executive-primary px-4 py-2 rounded-lg text-xs font-display uppercase font-bold tracking-wider"
            >
              Launch Workspace
            </Link>
          </div>
        </div>
      </motion.header>

      {/* SCENE 01 — OPENING (Hero Section) */}
      <section id="platform" className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto min-h-[85vh] flex items-center justify-center z-10 text-center">
        <motion.div style={{ scale: heroScale }} className="w-full max-w-4xl mx-auto space-y-8">
          
          <div className="space-y-4">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-accent-400 bg-accent-600/10 border border-white/[0.08] px-3 py-1 rounded-full inline-block">
              EXECUTIVE BUSINESS OPERATING SYSTEM
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-extrabold text-white tracking-tight leading-[1.05]">
              YOUR BUSINESS DOESN'T NEED ANOTHER CHATBOT.<br />
              <span className="text-accent-400">IT NEEDS A WORKFORCE.</span>
            </h1>
          </div>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-sans leading-relaxed">
            Set a business objective. VenturePilot's AI CEO plans the strategy, coordinates specialized agents, executes the work, and brings consequential decisions back to you.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="/register"
              className="btn-executive-primary px-8 py-3.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider text-center flex items-center justify-center gap-2"
            >
              ACTIVATE YOUR WORKFORCE <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#workforce"
              className="btn-executive-secondary px-8 py-3.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider text-center flex items-center justify-center gap-2"
            >
              EXPLORE THE SYSTEM
            </a>
          </div>

        </motion.div>
      </section>

      <div className="editorial-divider max-w-7xl mx-auto" />

      {/* SCENE 02 — GOAL DEPLOYMENT & VALUE CHAIN */}
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16 z-10 relative">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-widest">SYSTEM VALUE CHAIN</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight">
            How Autonomous Execution Resolves
          </h2>
          <p className="text-slate-400 text-sm font-sans max-w-xl mx-auto">
            From founder objective formulation to governed business outcome.
          </p>
        </div>

        {/* Editorial Value Flow Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: "01", title: "FOUNDER DIRECTIVE", desc: "Deploy strategic objective with target metrics and timeframe parameters." },
            { step: "02", title: "AI CEO STRATEGY", desc: "Formulates execution roadmap and delegates work to specialized agents." },
            { step: "03", title: "WORKFORCE EXECUTION", desc: "Autonomous agents run tools, gather market data, and score pipeline opportunities." },
            { step: "04", title: "HUMAN GOVERNANCE", desc: "High-risk actions pause at founder sign-off gate before execution." },
          ].map((s) => (
            <div key={s.step} className="precision-surface p-6 rounded-xl space-y-3 relative group hover:border-accent-500/40 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-accent-400">{s.step}</span>
                <div className="w-1.5 h-1.5 rounded-full bg-accent-500" />
              </div>
              <h3 className="text-sm font-display font-bold text-white uppercase tracking-wide">{s.title}</h3>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="editorial-divider max-w-7xl mx-auto" />

      {/* SCENE 03, 04, 05 & 06 — SPATIAL WORKFORCE ENGINE */}
      <section id="workforce" className="py-24 px-6 max-w-7xl mx-auto space-y-12 z-10 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.07] pb-8">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-accent-400 tracking-widest">SPATIAL VISUALIZATION</span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight mt-1">
              The AI Fleet Matrix
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400 max-w-md">
            7 Specialized Agents operating under central AI CEO governance. Hover any node to inspect telemetry.
          </p>
        </div>

        {/* Full-Width Precision Instrument Container */}
        <div className="w-full h-[70vh] md:h-[80vh] precision-surface rounded-2xl relative overflow-hidden shadow-2xl">
          <AIWorkforceScene activeStep={4} scrollProgress={0.5} />
        </div>
      </section>

      <div className="editorial-divider max-w-7xl mx-auto" />

      {/* SCENE 07 — HUMAN APPROVAL GATE */}
      <section id="governance" className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <div className="precision-surface p-8 sm:p-12 rounded-2xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full uppercase tracking-widest">
              HUMAN GOVERNANCE GATE
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
              Autonomous execution.<br />
              Explicit founder sign-off.
            </h2>
            <p className="text-sm text-slate-400 font-sans leading-relaxed">
              High-risk actions, financial commitments, and customer outreach pause automatically at the Approval Gate. Nothing executes externally without explicit authorization.
            </p>
            <ul className="space-y-2.5 text-xs text-slate-300 font-sans">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Scope-checked agent permissions.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Risk-categorized decision recommendations.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Immutable audit execution stream.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 precision-surface-raised p-6 rounded-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3 text-xs font-mono">
              <span className="text-amber-400 font-bold uppercase">EXECUTIVE DECISION REQUIRED</span>
              <span className="text-slate-500">app_8f2e90</span>
            </div>
            <div>
              <h3 className="text-base font-display font-bold text-white">Launch Outbound Lead Campaign</h3>
              <p className="text-xs text-slate-400 mt-1">AI CEO recommends deploying outreach to 20 verified B2B targets based on Research Agent output.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs font-mono bg-dark-950 p-3 rounded-lg border border-white/[0.07]">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">RECOMMENDATION</span>
                <span className="text-emerald-400 font-bold">Proceed</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">CONFIDENCE</span>
                <span className="text-slate-200 font-bold">High (94%)</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">RISK LEVEL</span>
                <span className="text-amber-400 font-bold">Low</span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Link href="/register" className="btn-executive-primary flex-1 py-2.5 rounded-lg text-center text-xs font-display font-bold uppercase tracking-wider">
                APPROVE ACTION
              </Link>
              <Link href="/register" className="btn-executive-secondary flex-1 py-2.5 rounded-lg text-center text-xs font-display font-bold uppercase tracking-wider">
                REVIEW DECISION
              </Link>
            </div>
          </div>

        </div>
      </section>

      <div className="editorial-divider max-w-7xl mx-auto" />

      {/* SCENE 08 & 09 — COMMAND CENTER CTA TRANSITION */}
      <section id="command-center" className="py-28 px-6 max-w-5xl mx-auto text-center space-y-8 z-10 relative">
        <span className="text-[10px] font-mono font-bold text-royal-gold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full">
          READY FOR DEPLOYMENT
        </span>
        <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
          Transition from strategy to execution.
        </h2>
        <p className="text-sm sm:text-base text-slate-400 font-sans max-w-xl mx-auto">
          Activate your AI CEO operating system and deploy measurable business objectives in minutes.
        </p>
        <div className="pt-2">
          <Link
            href="/register"
            className="btn-executive-primary px-8 py-4 rounded-lg text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            LAUNCH COMMAND CENTER <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] py-10 px-6 text-center text-xs font-mono text-slate-500 z-10 relative">
        <p>VenturePilot AI — Executive Business Operating System</p>
      </footer>
    </main>
  );
}