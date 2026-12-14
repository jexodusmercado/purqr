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
        ink: {
          DEFAULT: "#0B1B3A",
          700: "#243A5E",
          600: "#3A4E73",
          500: "#54647D",
          400: "#7A89A3",
          300: "#9AA8BF",
        },
        armor: {
          50: "#F7F9FD",
          100: "#EEF3FA",
          200: "#DEE7F4",
          300: "#C9D6E8",
          400: "#A9BAD2",
        },
        cobalt: {
          50: "#EAF0FE",
          100: "#D4E0FC",
          200: "#A9C0F7",
          300: "#7C9DF0",
          400: "#4C78E5",
          500: "#2A5BDC",
          DEFAULT: "#1B4FD8",
          600: "#1846BE",
          700: "#123A9E",
          800: "#0E2E7E",
        },
        crimson: {
          50: "#FDECEF",
          100: "#FAD3D9",
          500: "#E03248",
          DEFAULT: "#D7263D",
          600: "#BD1E33",
          700: "#9E1A2B",
        },
        sun: {
          DEFAULT: "#F5C518",
          100: "#FFF4CC",
          200: "#FCE58A",
          300: "#F9D44F",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(11, 27, 58, 0.05), 0 12px 28px -20px rgba(11, 27, 58, 0.45)",
        lift: "0 10px 24px -14px rgba(27, 79, 216, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
