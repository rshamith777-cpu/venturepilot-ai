import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: "#1a1e2b", // Medium Calm Slate Canvas
          900: "#262d40", // Medium Precision Panel
          850: "#2b3348", // Medium Raised Panel
          800: "#313a52", // Border / Card Highlight
          700: "#3d4866",
          600: "#4a577c",
        },
        cyan: {
          400: "#60a5fa", // Muted Calm Sky
          500: "#3b82f6",
        },
        royal: {
          gold: "#f59e0b",
          goldLight: "#fbbf24",
          violet: "#a78bfa",
          sapphire: "#6366f1",
          emerald: "#34d399",
        },
        accent: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#818cf8",
          600: "#6366f1",
          700: "#4f46e5",
          800: "#4338ca",
          900: "#3730a3",
        },
      },
      fontFamily: {
        sans: ["var(--font-sora)", "Sora", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "Space Grotesk", "sans-serif"],
        mono: ["var(--font-space)", "ui-monospace", "monospace"],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-spin': 'spin 14s linear infinite',
      }
    },
  },
  plugins: [],
};
export default config;