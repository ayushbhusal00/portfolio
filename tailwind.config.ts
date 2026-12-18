import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
      },
      colors: {
        accent: "color-mix(in srgb, var(--brand) calc(<alpha-value> * 100%), transparent)",
        // Custom text color tokens
        "text-base": "color-mix(in srgb, var(--text-base) calc(<alpha-value> * 100%), transparent)",
        "text-subtle": "color-mix(in srgb, var(--text-subtle) calc(<alpha-value> * 100%), transparent)",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // Custom base and border tokens
        "bg-base": "color-mix(in srgb, var(--bg-base) calc(<alpha-value> * 100%), transparent)",
        "bg-subtle": "color-mix(in srgb, var(--bg-subtle) calc(<alpha-value> * 100%), transparent)",
        "border-base": "color-mix(in srgb, var(--border-base) calc(<alpha-value> * 100%), transparent)",

        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        rotateBg: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        rotateBg: "rotateBg 18s linear infinite",
      },
    },
    boxShadow: {
      "elevation-card-rest":
        "0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)",
      "elevation-card-hover":
        "0 4px 12px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)",
    },
  },
  plugins: [tailwindcssAnimate],
  darkMode: ["class", "class"],
};
export default config;
