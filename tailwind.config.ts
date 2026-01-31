import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0e27",
        backgroundLight: "#1a1f3a",
        primary: "#00d9ff",
        // Horse colors
        horseRed: "#ef4444",
        horseBlue: "#3b82f6",
        horseYellow: "#eab308",
        // Eliminated state
        eliminated: "#6b7280",
      },
      animation: {
        glow: "glow 2s ease-in-out infinite",
        eliminate: "eliminate 0.5s ease-out",
        reveal: "reveal 0.3s ease-out",
        "pulse-fast": "pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shake: "shake 0.5s ease-in-out",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        glow: {
          "0%, 100%": { boxShadow: "0 0 5px #00d9ff, 0 0 10px #00d9ff" },
          "50%": { boxShadow: "0 0 10px #00d9ff, 0 0 20px #00d9ff" },
        },
        eliminate: {
          "0%": {
            transform: "scale(0.8)",
            opacity: "0",
          },
          "50%": {
            transform: "scale(1.05)",
          },
          "100%": {
            transform: "scale(1)",
            opacity: "1",
          },
        },
        reveal: {
          "0%": {
            transform: "scale(0.95)",
            opacity: "0.5",
          },
          "50%": {
            transform: "scale(1.05)",
            opacity: "1",
          },
          "100%": {
            transform: "scale(1)",
            opacity: "1",
          },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "10%, 30%, 50%, 70%, 90%": { transform: "translateX(-5px)" },
          "20%, 40%, 60%, 80%": { transform: "translateX(5px)" },
        },
      },
    },
  },
  plugins: [],
  safelist: [
    'bg-horseRed',
    'bg-horseBlue',
    'bg-horseYellow',
    'text-horseRed',
    'text-horseBlue',
    'text-horseYellow',
    'border-horseRed',
    'border-horseBlue',
    'border-horseYellow',
  ],
};
export default config;
