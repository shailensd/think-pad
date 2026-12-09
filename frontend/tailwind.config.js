import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter Variable", "ui-sans-serif", "system-ui", "sans-serif"] },
    },
  },
  plugins: [daisyui],
  daisyui: {
    darkTheme: "frog-dark",
    themes: [
      {
        "frog-dark": {
          primary: "#4ade80",
          "primary-content": "#052e16",
          secondary: "#fbbf24",
          "secondary-content": "#1f1500",
          accent: "#fb7185",
          neutral: "#1b2420",
          "neutral-content": "#d7e3dc",
          "base-100": "#121a16",
          "base-200": "#0b110e",
          "base-300": "#070b09",
          "base-content": "#e6efe9",
          info: "#38bdf8",
          success: "#4ade80",
          warning: "#fbbf24",
          error: "#f87171",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.75rem",
          "--rounded-badge": "0.5rem",
        },
        "frog-light": {
          primary: "#16a34a",
          "primary-content": "#ffffff",
          secondary: "#d97706",
          "secondary-content": "#ffffff",
          accent: "#e11d48",
          neutral: "#1f2a24",
          "neutral-content": "#e6efe9",
          "base-100": "#ffffff",
          "base-200": "#f2f6f3",
          "base-300": "#e1e9e3",
          "base-content": "#17211b",
          info: "#0284c7",
          success: "#16a34a",
          warning: "#d97706",
          error: "#dc2626",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.75rem",
          "--rounded-badge": "0.5rem",
        },
      },
    ],
  },
};
