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
        logik: {
          bg: "var(--logik-bg)",
          "bg-dark": "var(--logik-bg-dark)",
          surface: "var(--logik-surface)",
          "surface-dark": "var(--logik-surface-dark)",
          subtle: "var(--logik-subtle)",
          border: "var(--logik-border)",
          "border-dark": "var(--logik-border-dark)",
          accent: "var(--logik-accent)",
          "accent-hover": "var(--logik-accent-hover)",
          "accent-soft": "var(--logik-accent-soft)",
          cyan: "var(--logik-cyan)",
          ink: "var(--logik-bg-dark)",
          white: "var(--logik-surface)",
          ice: "var(--logik-bg)",
          black: "var(--logik-bg-dark)",
          blue: "var(--logik-accent)",
          "blue-hover": "var(--logik-accent-hover)",
          "blue-soft": "var(--logik-accent-soft)",
        },
        app: "var(--logik-bg)",
        surface: "var(--logik-surface)",
        subtle: "var(--logik-subtle)",
        sidebar: "var(--logik-bg-dark)",
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        brand: {
          primary: "var(--logik-accent)",
          hover: "var(--logik-accent-hover)",
          soft: "var(--logik-accent-soft)",
          cyan: "var(--logik-cyan)",
        },
        border: {
          light: "var(--logik-border)",
          dark: "var(--logik-border-dark)",
          default: "var(--logik-border)",
          focus: "var(--logik-accent)",
        },
        semantic: {
          success: {
            text: "var(--status-success-text)",
            bg: "var(--status-success-bg)",
            border: "var(--status-success-border)",
          },
          warning: {
            text: "var(--status-warning-text)",
            bg: "var(--status-warning-bg)",
            border: "var(--status-warning-border)",
          },
          process: {
            text: "var(--status-process-text)",
            bg: "var(--status-process-bg)",
            border: "var(--status-process-border)",
          },
          danger: {
            text: "var(--status-danger-text)",
            bg: "var(--status-danger-bg)",
            border: "var(--status-danger-border)",
          },
          archived: {
            text: "var(--status-archived-text)",
            bg: "var(--status-archived-bg)",
            border: "var(--status-archived-border)",
          },
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(9, 13, 11, 0.05)",
      },
      borderRadius: {
        card: "1rem",
        control: "0.75rem",
      },
    },
  },
  plugins: [],
};

export default config;
