"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  Bot,
  Zap,
  Sparkles,
  Shield,
  X,
  Play,
  Pause,
  Cpu,
  Layers,
  CheckCircle2,
} from "lucide-react";
import type { Agent, AgentRun } from "@/types";

export interface AgentNode {
  id: string;
  name: string;
  role: string;
  color: string;
  status: "active" | "running" | "idle" | "planned";
  purpose: string;
  tools: string[];
  scope: string;
  orbitRadius: number;
  orbitSpeed: number;
  angle: number;
  yOffset: number;
  x3d?: number;
  y3d?: number;
  z3d?: number;
  screenX?: number;
  screenY?: number;
  shadowX?: number;
  shadowY?: number;
  scale?: number;
  opacity?: number;
}

const DEFAULT_AGENTS: AgentNode[] = [
  {
    id: "research",
    name: "Research Agent",
    role: "Market & Competitor Intelligence",
    color: "#38bdf8",
    status: "active",
    purpose: "Scrapes web data, analyzes competitors, and synthesizes market opportunity trends.",
    tools: ["WebScraper", "SerpAPI", "CompetitorScorer", "TrendSynthesizer"],
    scope: "read-only",
    orbitRadius: 280,
    orbitSpeed: 0.007,
    angle: 0,
    yOffset: -40,
  },
  {
    id: "prospecting",
    name: "Prospecting Agent",
    role: "Lead Generation & Outreach",
    color: "#8b5cf6",
    status: "running",
    purpose: "Discovers target leads, validates email contact vectors, and drafts personalized outreach.",
    tools: ["LeadScraper", "EmailVerifier", "OutreachComposer", "DomainEnricher"],
    scope: "bounded-actions",
    orbitRadius: 380,
    orbitSpeed: -0.005,
    angle: (Math.PI * 2) / 7,
    yOffset: 50,
  },
  {
    id: "marketing",
    name: "Marketing Agent",
    role: "Campaign Strategy & Copywriting",
    color: "#ec4899",
    status: "active",
    purpose: "Generates high-converting ad copy, landing page variants, and SEO channel strategies.",
    tools: ["CopyGenerator", "SEOAnalyzer", "CampaignPlanner", "VariantTester"],
    scope: "bounded-actions",
    orbitRadius: 320,
    orbitSpeed: 0.006,
    angle: ((Math.PI * 2) / 7) * 2,
    yOffset: -30,
  },
  {
    id: "sales_intelligence",
    name: "Sales Intel Agent",
    role: "Pipeline & Deal Optimizer",
    color: "#10b981",
    status: "running",
    purpose: "Scores inbound lead urgency and provides real-time objection handling hints for sales reps.",
    tools: ["CRMConnector", "DealScorer", "ObjectionEngine", "RevenuePredictor"],
    scope: "read-only",
    orbitRadius: 440,
    orbitSpeed: -0.004,
    angle: ((Math.PI * 2) / 7) * 3,
    yOffset: 40,
  },
  {
    id: "analytics",
    name: "Analytics Agent",
    role: "Telemetry & Metric Audit",
    color: "#f59e0b",
    status: "active",
    purpose: "Monitors ROI metrics, customer conversion pipelines, and performs anomaly detection.",
    tools: ["PostgresAnalytics", "MetricsPlotter", "AnomalyDetector", "FunnelAuditor"],
    scope: "read-only",
    orbitRadius: 240,
    orbitSpeed: 0.009,
    angle: ((Math.PI * 2) / 7) * 4,
    yOffset: -50,
  },
  {
    id: "finance",
    name: "Finance Agent",
    role: "Budgeting & Cashflow Guardian",
    color: "#6366f1",
    status: "planned",
    purpose: "Tracks CAC, LTV ratios, cloud infrastructure cost burn, and vendor payment gates.",
    tools: ["StripeAPI", "CostCalculator", "BudgetWatcher", "InvoiceAuditor"],
    scope: "bounded-actions",
    orbitRadius: 490,
    orbitSpeed: 0.0035,
    angle: ((Math.PI * 2) / 7) * 5,
    yOffset: -15,
  },
  {
    id: "customer_success",
    name: "Customer Success Agent",
    role: "Retention & Churn Risk Predictor",
    color: "#14b8a6",
    status: "active",
    purpose: "Analyzes customer product health scores, flags churn risks, and triggers re-engagement campaigns.",
    tools: ["HealthScorer", "ChurnDetector", "NPSAuditor", "SupportAssistant"],
    scope: "read-only",
    orbitRadius: 350,
    orbitSpeed: -0.0045,
    angle: ((Math.PI * 2) / 7) * 6,
    yOffset: 55,
  },
];

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
}

interface SignalPulse {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  speed: number;
  color: string;
}

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function AIWorkforceScene({
  agents = [],
  agentRuns = [],
}: {
  agents?: Agent[];
  agentRuns?: AgentRun[];
  activeStep?: number;
  scrollProgress?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedAgent, setSelectedAgent] = useState<AgentNode | null>(null);
  const [hoveredAgent, setHoveredAgent] = useState<AgentNode | null>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(1);
  const [mouseRot, setMouseRot] = useState({ x: 0, y: 0 });
  const [nodesState, setNodesState] = useState<AgentNode[]>(DEFAULT_AGENTS);

  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pulsesRef = useRef<SignalPulse[]>([]);
  const sparksRef = useRef<ClickSpark[]>([]);

  // Initialize Ambient Particle Starfield
  useEffect(() => {
    const pts: Particle[] = [];
    const colors = ["#2887fb", "#38bdf8", "#a855f7", "#ec4899", "#10b981", "#6366f1", "#14b8a6"];
    for (let i = 0; i < 350; i++) {
      pts.push({
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1100,
        z: (Math.random() - 0.5) * 1600,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        vz: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2.2 + 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.75 + 0.25,
      });
    }
    particlesRef.current = pts;
  }, []);

  // Main 3D Projection Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let time = 0;

    const render = () => {
      time += 0.014 * rotationSpeed;
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2 - 20;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw 3D Perspective Floor Grid
      const tiltX = 0.52 + mouseRot.y * 0.15;
      const floorY = centerY + 120;

      ctx.save();
      ctx.strokeStyle = "rgba(99, 102, 241, 0.08)";
      ctx.lineWidth = 1;

      for (let r = 100; r <= 620; r += 90) {
        ctx.beginPath();
        ctx.ellipse(centerX, floorY, r, r * Math.sin(tiltX), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const outerX = centerX + Math.cos(a) * 650;
        const outerY = floorY + Math.sin(a) * 650 * Math.sin(tiltX);
        ctx.beginPath();
        ctx.moveTo(centerX, floorY);
        ctx.lineTo(outerX, outerY);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Render Ambient Particle Constellation
      const fov = 560;
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.x > 800) p.x = -800;
        if (p.x < -800) p.x = 800;
        if (p.y > 550) p.y = -550;
        if (p.y < -550) p.y = 550;
        if (p.z > 800) p.z = -800;
        if (p.z < -800) p.z = 800;

        const scale = fov / (fov + p.z + 480);
        const px = centerX + p.x * scale;
        const py = centerY + p.y * scale;

        if (px > 0 && px < width && py > 0 && py < height && scale > 0) {
          ctx.save();
          ctx.globalAlpha = p.alpha * Math.min(1, scale);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // 3. Compute 3D Isometric Orbital Projection
      const updatedNodes = nodesState.map((node) => {
        const currentAngle = isRotating
          ? node.angle + time * node.orbitSpeed
          : node.angle;

        const rawX = Math.cos(currentAngle) * node.orbitRadius;
        const rawZ = Math.sin(currentAngle) * node.orbitRadius;
        const rawY = node.yOffset + Math.sin(time * 1.8 + currentAngle) * 25;

        const x3d = rawX + mouseRot.x * 50;
        const z3d = rawZ * Math.cos(tiltX) - rawY * Math.sin(tiltX);
        const y3d = rawZ * Math.sin(tiltX) + rawY * Math.cos(tiltX);

        const scale = fov / (fov + z3d + 280);
        const screenX = centerX + x3d * scale;
        const screenY = centerY + y3d * scale;

        const shadowX = centerX + rawX * scale;
        const shadowY = floorY + rawZ * Math.sin(tiltX) * scale;

        const opacity = Math.max(0.4, Math.min(1, (z3d + 450) / 550));

        return {
          ...node,
          x3d,
          y3d,
          z3d,
          screenX,
          screenY,
          shadowX,
          shadowY,
          scale,
          opacity,
        };
      });

      updatedNodes.sort((a, b) => (a.z3d || 0) - (b.z3d || 0));

      // 4. Render Projected Ground Shadows
      updatedNodes.forEach((node) => {
        if (!node.shadowX || !node.shadowY || !node.scale) return;
        ctx.save();
        ctx.globalAlpha = (node.opacity || 0.5) * 0.4;
        ctx.fillStyle = "#000000";
        ctx.shadowBlur = 18;
        ctx.shadowColor = node.color;
        ctx.beginPath();
        ctx.ellipse(node.shadowX, node.shadowY, 22 * node.scale, 9 * node.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (node.screenX && node.screenY) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(node.screenX, node.screenY);
          ctx.lineTo(node.shadowX, node.shadowY);
          ctx.stroke();
        }
        ctx.restore();
      });

      // 5. Render Central AI CEO Polyhedral Core (Metallic Crystal Lattice)
      ctx.save();
      ctx.strokeStyle = "rgba(99, 102, 241, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 130, 42, time * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 160, 48, -time * 0.7, 0, Math.PI * 2);
      ctx.stroke();

      const coreRadius = 30;
      const vertices = [
        { x: 0, y: -coreRadius },
        { x: Math.cos(time * 0.9) * coreRadius, y: 0 },
        { x: Math.sin(time * 0.9 + 1.5) * coreRadius, y: 0 },
        { x: -Math.cos(time * 0.9) * coreRadius, y: 0 },
        { x: -Math.sin(time * 0.9 + 1.5) * coreRadius, y: 0 },
        { x: 0, y: coreRadius },
      ];

      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          ctx.beginPath();
          ctx.moveTo(centerX + vertices[i].x, centerY + vertices[i].y);
          ctx.lineTo(centerX + vertices[j].x, centerY + vertices[j].y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = "#f59e0b";
      ctx.shadowBlur = 16;
      ctx.shadowColor = "#f59e0b";
      ctx.beginPath();
      ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. Draw Connections & Signal Pulses
      updatedNodes.forEach((node) => {
        if (!node.screenX || !node.screenY) return;

        const isAct = node.status === "active" || node.status === "running";
        const isHovered = hoveredAgent?.id === node.id;
        const isDimmed = hoveredAgent && !isHovered;

        ctx.save();
        ctx.strokeStyle = isAct ? "rgba(99, 102, 241, 0.45)" : "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = isHovered ? 1.8 : 1;
        ctx.globalAlpha = isDimmed ? 0.2 : (node.opacity || 0.5) * 0.85;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(node.screenX, node.screenY);
        ctx.stroke();

        if (isAct && Math.random() < 0.04) {
          pulsesRef.current.push({
            fromX: centerX,
            fromY: centerY,
            toX: node.screenX,
            toY: node.screenY,
            progress: 0,
            speed: 0.02 + Math.random() * 0.02,
            color: node.color,
          });
        }
        ctx.restore();
      });

      // 7. Render Laser Pulses
      pulsesRef.current.forEach((pulse, idx) => {
        pulse.progress += pulse.speed;
        const curX = pulse.fromX + (pulse.toX - pulse.fromX) * pulse.progress;
        const curY = pulse.fromY + (pulse.toY - pulse.fromY) * pulse.progress;

        ctx.save();
        ctx.fillStyle = pulse.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = pulse.color;
        ctx.beginPath();
        ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (pulse.progress >= 1) {
          pulsesRef.current.splice(idx, 1);
        }
      });

      // 8. Render Click Spark Explosions
      sparksRef.current.forEach((spark, idx) => {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 0.04;

        if (spark.life > 0) {
          ctx.save();
          ctx.globalAlpha = spark.life;
          ctx.fillStyle = spark.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = spark.color;
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, 4 * spark.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          sparksRef.current.splice(idx, 1);
        }
      });

      // 9. Render 3D Spherical Fleet Nodes & Labels
      updatedNodes.forEach((node) => {
        if (!node.screenX || !node.screenY || !node.scale) return;

        const isHovered = hoveredAgent?.id === node.id;
        const isSelected = selectedAgent?.id === node.id;
        const orbRadius = (isHovered ? 24 : 18) * node.scale;

        ctx.save();
        ctx.globalAlpha = node.opacity || 1;

        ctx.fillStyle = node.color;
        ctx.shadowBlur = isHovered || isSelected ? 42 : 24;
        ctx.shadowColor = node.color;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, orbRadius + 9, 0, Math.PI * 2);
        ctx.fill();

        const nodeGrad = ctx.createRadialGradient(
          node.screenX - orbRadius * 0.35,
          node.screenY - orbRadius * 0.35,
          1,
          node.screenX,
          node.screenY,
          orbRadius
        );
        nodeGrad.addColorStop(0, "#ffffff");
        nodeGrad.addColorStop(0.4, node.color);
        nodeGrad.addColorStop(1, "#0b0f19");

        ctx.fillStyle = nodeGrad;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, orbRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = node.color;
        ctx.lineWidth = (isHovered ? 3.5 : 2.2) * node.scale;
        ctx.stroke();

        const labelY = node.screenY + orbRadius + 22;
        const text = node.name;
        ctx.font = `600 ${Math.round(12.5 * node.scale)}px Inter, sans-serif`;
        const textWidth = ctx.measureText(text).width;
        const padX = 12;
        const padY = 6;

        ctx.fillStyle = isHovered ? "rgba(13, 19, 38, 0.95)" : "rgba(11, 15, 25, 0.92)";
        ctx.strokeStyle = isHovered ? node.color : "rgba(255, 255, 255, 0.15)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(
          node.screenX - textWidth / 2 - padX,
          labelY - padY - 8,
          textWidth + padX * 2,
          19 + padY,
          8
        );
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isHovered ? "#ffffff" : node.color;
        ctx.shadowBlur = isHovered ? 12 : 0;
        ctx.shadowColor = node.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, node.screenX, labelY);

        ctx.restore();
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRotating, rotationSpeed, mouseRot, hoveredAgent, selectedAgent, nodesState]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseRot({ x, y });

    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const tiltX = 0.52 + y * 0.15;
    const fov = 560;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let found: AgentNode | null = null;
    nodesState.forEach((node) => {
      const rawX = Math.cos(node.angle) * node.orbitRadius;
      const rawZ = Math.sin(node.angle) * node.orbitRadius;
      const rawY = node.yOffset;

      const x3d = rawX + x * 50;
      const z3d = rawZ * Math.cos(tiltX) - rawY * Math.sin(tiltX);
      const y3d = rawZ * Math.sin(tiltX) + rawY * Math.cos(tiltX);

      const scale = fov / (fov + z3d + 280);
      const sx = centerX + x3d * scale;
      const sy = centerY + y3d * scale;

      const dist = Math.hypot(mouseX - sx, mouseY - sy);
      if (dist < 38) {
        found = node;
      }
    });

    setHoveredAgent(found);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (hoveredAgent) {
      setSelectedAgent(hoveredAgent);

      for (let i = 0; i < 25; i++) {
        sparksRef.current.push({
          x: clickX,
          y: clickY,
          vx: (Math.random() - 0.5) * 9,
          vy: (Math.random() - 0.5) * 9,
          life: 1,
          color: hoveredAgent.color,
        });
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={handleCanvasClick}
      className="w-full h-full min-h-[75vh] md:min-h-[82vh] bg-dark-950 relative rounded-3xl border border-white/[0.12] overflow-hidden select-none shadow-2xl group"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block relative z-10 cursor-pointer"
      />

      {/* TOP COCKPIT TOOLBAR */}
      <div className="absolute top-5 left-5 right-5 z-30 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3 precision-surface px-4 py-2.5 rounded-2xl border border-white/[0.08] text-xs font-mono shadow-2xl">
          <span className="w-2.5 h-2.5 rounded-full bg-accent-400 animate-ping" />
          <span className="text-white font-bold uppercase tracking-wider">3D ISOMETRIC NEURAL FLEET</span>
          <span className="text-accent-400 font-bold bg-accent-600/20 px-2.5 py-0.5 rounded border border-white/[0.1]">
            {nodesState.length} AGENTS ACTIVE
          </span>
        </div>

        <div className="flex items-center gap-2 precision-surface p-1.5 rounded-2xl border border-white/[0.08] text-xs font-mono shadow-2xl">
          <button
            onClick={() => setIsRotating(!isRotating)}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 text-xs font-semibold ${
              isRotating
                ? "bg-accent-600/30 text-accent-300 border border-white/[0.1]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {isRotating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isRotating ? "ORBITING" : "PAUSED"}</span>
          </button>
          <button
            onClick={() => setRotationSpeed((s) => (s === 1 ? 2.2 : 1))}
            className={`px-3 py-1.5 rounded-xl border transition-all text-xs font-bold ${
              rotationSpeed > 1
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "precision-surface border-white/[0.08] text-slate-400"
            }`}
          >
            <Zap className="h-3.5 w-3.5 inline mr-1" />
            {rotationSpeed > 1 ? "TURBO 2.2X" : "1.0X"}
          </button>
        </div>
      </div>

      {/* CENTRAL AI CEO CORE OVERLAY LABEL */}
      <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full precision-surface border border-amber-500/50 text-xs font-mono font-extrabold text-white shadow-2xl">
          <BrainCircuit className="h-4 w-4 text-amber-400 animate-pulse" />
          <span>AI CEO ORCHESTRATOR</span>
        </div>
      </div>

      {/* HOVER TOOLTIP */}
      <AnimatePresence>
        {hoveredAgent && !selectedAgent && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 p-3.5 px-5 rounded-2xl precision-surface border border-white/[0.08] shadow-2xl flex items-center gap-4 text-xs font-mono pointer-events-none"
          >
            <div
              className="w-3.5 h-3.5 rounded-full animate-ping shrink-0"
              style={{ backgroundColor: hoveredAgent.color }}
            />
            <div>
              <span className="font-extrabold text-white block text-sm">{hoveredAgent.name}</span>
              <span className="text-xs text-slate-400">{hoveredAgent.role}</span>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-lg bg-dark-950 border border-white/[0.08] text-slate-300 font-bold uppercase shrink-0">
              CLICK TO INSPECT
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TELEMETRY INSPECTOR PANEL */}
      <AnimatePresence>
        {selectedAgent && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.95 }}
            className="absolute inset-x-6 bottom-6 z-40 p-6 rounded-3xl precision-surface border border-white/[0.08] shadow-2xl space-y-4 pointer-events-auto"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="h-11 w-11 rounded-2xl border flex items-center justify-center shadow-lg"
                  style={{
                    backgroundColor: `${selectedAgent.color}20`,
                    borderColor: selectedAgent.color,
                  }}
                >
                  <Bot className="h-6 w-6" style={{ color: selectedAgent.color }} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2.5">
                    {selectedAgent.name}
                    <span
                      className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase"
                      style={{
                        backgroundColor: `${selectedAgent.color}20`,
                        color: selectedAgent.color,
                        border: `1px solid ${selectedAgent.color}40`,
                      }}
                    >
                      {selectedAgent.status}
                    </span>
                  </h3>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">{selectedAgent.role}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAgent(null)}
                className="p-2 rounded-xl bg-dark-950 border border-white/[0.08] text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">{selectedAgent.purpose}</p>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
              <div className="p-3 rounded-2xl bg-dark-950 border border-white/[0.08] space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">PERMISSION SCOPE</span>
                <span className="text-cyan-400 font-bold uppercase text-xs">{selectedAgent.scope}</span>
              </div>
              <div className="p-3 rounded-2xl bg-dark-950 border border-white/[0.08] space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">PERMITTED TOOLSETS</span>
                <span className="text-emerald-400 font-bold text-xs">{selectedAgent.tools.length} Tools Configured</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
