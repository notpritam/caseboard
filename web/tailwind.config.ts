import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "Consolas", "monospace"],
      },
      colors: {
        noir: {
          50: "#f5f5f0",
          100: "#e8e6db",
          200: "#d4d0c0",
          300: "#b8b29e",
          400: "#9a937c",
          500: "#7d7662",
          600: "#635d4e",
          700: "#504b40",
          800: "#3d3a33",
          900: "#2a2824",
          950: "#1a1916",
        },
        evidence: {
          document: "#d4a574",
          forensic: "#6ba5a5",
          testimony: "#8b7ec8",
          physical: "#c47a5a",
          digital: "#5a9ec4",
          photo: "#c45a7a",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
