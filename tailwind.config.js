/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: "#07070C",
          soft: "#0B0B12",
        },
        surface: {
          DEFAULT: "#101018",
          raised: "#161622",
        },
        violet: {
          DEFAULT: "#8B5CF6",
          soft: "#A78BFA",
          deep: "#6D28D9",
        },
        cyan: {
          DEFAULT: "#22D3EE",
          soft: "#67E8F9",
        },
        ember: {
          DEFAULT: "#FB7185",
          soft: "#FDA4AF",
        },
        gold: {
          DEFAULT: "#F5B942",
          soft: "#FBD98A",
        },
        ink: {
          DEFAULT: "#F4F4F7",
          muted: "#9497AB",
          faint: "#5C5F72",
        },
      },
      fontFamily: {
        display: ["'Chakra Petch'", "'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "power-gradient": "linear-gradient(135deg, #8B5CF6 0%, #22D3EE 100%)",
        "power-gradient-soft": "linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(34,211,238,0.18) 100%)",
        "radial-glow": "radial-gradient(circle at 50% 0%, rgba(139,92,246,0.25), transparent 60%)",
        "grid-lines": "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(139,92,246,0.45)",
        "glow-cyan": "0 0 40px -10px rgba(34,211,238,0.45)",
        card: "0 1px 0 0 rgba(255,255,255,0.06) inset, 0 8px 30px -12px rgba(0,0,0,0.6)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: 1, filter: "drop-shadow(0 0 6px rgba(139,92,246,0.7))" },
          "50%": { opacity: 0.55, filter: "drop-shadow(0 0 2px rgba(139,92,246,0.3))" },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(14px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        drift: {
          "0%, 100%": { transform: "translate(0,0)" },
          "50%": { transform: "translate(20px,-15px)" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        fadeUp: "fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 2.5s linear infinite",
        drift: "drift 9s ease-in-out infinite",
        spinSlow: "spinSlow 14s linear infinite",
      },
    },
  },
  plugins: [],
};
