/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta TradingView-fidelity
        bg: "#131722",
        panel: "#1e222d",
        border: "#2a2e39",
        up: "#26a69a",
        down: "#ef5350",
        accent: "#2962ff",
        amber: "#f7832e",
        muted: "#787b86",
        text: "#d1d4dc",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', '"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        flashUp: {
          "0%": { backgroundColor: "rgba(38,166,154,0.25)" },
          "100%": { backgroundColor: "transparent" },
        },
        flashDown: {
          "0%": { backgroundColor: "rgba(239,83,80,0.25)" },
          "100%": { backgroundColor: "transparent" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        flashUp: "flashUp 0.4s ease-out",
        flashDown: "flashDown 0.4s ease-out",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [],
};
