/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F3F9FC",
        panel: "#FFFFFF",
        line: "#DCEBF2",
        pine: {
          DEFAULT: "#072B40",
          soft: "#0B3B55",
          active: "#0E5674",
        },
        brand: {
          DEFAULT: "#0891B2",
          soft: "#E0F7FC",
          glow: "#22D3EE",
        },
        ink: {
          hi: "#0B1F2E",
          mid: "#3E5C6E",
          low: "#8AA5B4",
        },
        stage: {
          collect: "#38BDF8",
          categorize: "#8B5CF6",
          priority: "#F59E0B",
          patterns: "#14B8A6",
          recommend: "#FB7185",
          exception: "#EF4444",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 18px rgba(34,211,238,0.55)",
        card: "0 1px 2px rgba(8,145,178,0.06), 0 8px 24px -12px rgba(8,145,178,0.18)",
      },
      keyframes: {
        pulseDot: {
          "0%": { transform: "scale(0.9)", opacity: 0.8 },
          "70%": { transform: "scale(2.2)", opacity: 0 },
          "100%": { opacity: 0 },
        },
        travel: {
          "0%": { left: "0%" },
          "100%": { left: "100%" },
        },
      },
      animation: {
        pulseDot: "pulseDot 1.6s cubic-bezier(0,0,0.2,1) infinite",
        travel: "travel 2.4s linear infinite",
      },
    },
  },
  plugins: [],
}