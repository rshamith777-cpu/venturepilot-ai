# VenturePilot AI — Art Direction & Design System Specifications

---

### 1. Visual Thesis & Narrative Concept
* **Product Identity:** VenturePilot AI — Autonomous Business Command Center
* **Tagline:** *"Your business doesn't need another chatbot. It needs a workforce."*
* **Visual Metaphor:** A dark, tactile, computational operational environment where an AI CEO interprets business goals, delegates tasks to satellite agents (Research, Prospecting, Marketing, Sales Intel, Analytics), and executes through an explicit Human Approval Gate.

---

### 2. Color System Tokens
* **Base Surface:** `#06080D` (`dark-950`)
* **Raised Surface:** `#0B0F19` (`dark-900`)
* **Elevated Surface:** `#101625` (`dark-850`)
* **Interactive Surface:** `#131C2C` (`dark-800`)
* **Primary Accent:** `#2887FB` (`accent-500` - AI CEO & Core Active State)
* **Secondary Accent:** `#22D3EE` (`cyan-400` - Data Rays & System Metadata)
* **Status Badges:**
  - **Success:** `#34D399` (Completed / Approved)
  - **Warning:** `#F59E0B` (Pending Approval Gate)
  - **Danger:** `#EF4444` (Task Exception / Rejected)

---

### 3. Typography & Hierarchy Rules
* **Display / Headings:** `Inter` (sans-serif), bold weight, tight letter-spacing (`tracking-tight`).
* **Body Text:** Slate-300 / Slate-400 for high legibility and operational clarity.
* **Technical Metadata:** `font-mono` (Roboto Mono / JetBrains Mono fallback) strictly reserved for timestamps, agent run IDs, API status badges (`● GROQ LIVE`), and event logs.

---

### 4. Depth, Borders & Skeuomorphic Highlights
* **Depth:** Layered composition via surface tokens rather than uncalibrated glass blur.
* **Inset Highlights:** Subtle 1px borders using `rgba(255, 255, 255, 0.08)` and `rgba(40, 135, 251, 0.25)`.
* **Shadows & Glow:** Outer glows (`box-shadow: 0 0 30px -10px rgba(40, 135, 251, 0.2)`) used selectively on active 3D containers and elevated approval cards.

---

### 5. Three.js & Animation Language
* **Three.js Core Responsibility:** 3D Spatial Workforce Matrix rendering central AI CEO core with satellite agent nodes and responsive vector data rays.
* **Scroll & Choreography:** Lenis + GSAP ScrollTrigger for narrative scroll sequences; Framer Motion for micro-interactions, modal dialogs, and button state transitions.
* **Fallback & Accessibility:** Reduced motion (`prefers-reduced-motion`) support and zero-dependency SVG vector fallback rendering when WebGL is unavailable.
