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
          white: "var(--logik-white)",
          ice: "var(--logik-ice)",
          subtle: "var(--logik-subtle)",
          black: "var(--logik-black)",
          "surface-dark": "var(--logik-surface-dark)",
          blue: "var(--logik-blue)",
          "blue-hover": "var(--logik-blue-hover)",
          "blue-soft": "var(--logik-blue-soft)",
        },
        app: "var(--bg-app)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        sidebar: "var(--bg-sidebar)",
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        brand: {
          primary: "var(--logik-blue)",
          hover: "var(--logik-blue-hover)",
          soft: "var(--logik-blue-soft)",
        },
        border: {
          light: "var(--border-light)",
          dark: "var(--border-dark)",
          default: "var(--border-light)",
          focus: "var(--logik-blue)",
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
        card: "0 1px 3px rgba(10, 10, 10, 0.04)",
      },
      borderRadius: {
        card: "1rem", // 16px (rounded-2xl)
        control: "0.75rem", // 12px (rounded-xl)
      },
    },
  },
  plugins: [],
};

export default config;
