import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0A0E18",
        surface: "#121829",
        "surface-raised": "#1A2236",
        "surface-hover": "#202A42",
        border: {
          DEFAULT: "#252E45",
          light: "#323E5C",
        },
        paper: "#EEEBE2",
        muted: "#8C93A8",
        highlight: {
          DEFAULT: "#F2B441",
          dim: "#7A621F",
        },
        teal: {
          DEFAULT: "#4ED8C8",
          dim: "#1F4D49",
        },
        danger: "#F2545B",
      },
      fontFamily: {
        display: ["var(--font-source-serif)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "highlight-stroke":
          "linear-gradient(transparent 58%, rgba(242, 180, 65, 0.38) 58%)",
        "grain": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 12px 24px -12px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
