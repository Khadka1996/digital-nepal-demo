import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#081F49",
          800: "#0B3067",
          700: "#123C7D",
        },
        action: {
          DEFAULT: "#E51C44",
          dim: "#FCE7EA",
        },
        accent: {
          DEFAULT: "#0099FF",
          dim: "#E5F5FF",
        },
        success: { DEFAULT: "#17B26A", dim: "#E7F8EF" },
        danger: { DEFAULT: "#F04438", dim: "#FDEDEC" },
        warning: { DEFAULT: "#F79009", dim: "#FEF3E2" },
        violet: { DEFAULT: "#7C3AED", dim: "#F1EBFD" },
        teal: { DEFAULT: "#0D9488", dim: "#E6F7F5" },
        muted: "#667085",
        muted2: "#98A2B3",
        ink: "#101828",
        line: "#E4E7EC",
        linesoft: "#EEF1F5",
        surface: "#FFFFFF",
        bg: "#F5F7FA",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        np: ["var(--font-noto-np)", "sans-serif"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "14px",
        xl: "18px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.06)",
        pop: "0 8px 24px rgba(16,24,40,.12)",
      },
    },
  },
  plugins: [],
};

export default config;
