import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Stage sombre type plan d'architecte
        ink: {
          DEFAULT: "#0B0D10",
          800: "#111418",
          700: "#171B21",
          600: "#1F242B",
        },
        // Terre / latérite
        terra: {
          DEFAULT: "#C2410C",
          400: "#EA580C",
          300: "#F97316",
        },
        // Ambre hi-vis
        amber: {
          glow: "#F59E0B",
          soft: "#FBBF24",
        },
        // Cyan blueprint (cotes, annotations techniques)
        blueprint: "#38BDF8",
        bone: "#F4EFE6",
        concrete: "#9AA3AD",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "terra-gradient":
          "linear-gradient(135deg, #F59E0B 0%, #EA580C 45%, #C2410C 100%)",
        "blueprint-grid":
          "linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
