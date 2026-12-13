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
        paper: "#F3EFE4",
        bone: "#EAE4D4",
        ink: "#171021",
        "ink-soft": "#2A2140",
        violet: "#6E3BFF",
        lilac: "#C9B6F2",
        acid: "#D8FF3E",
        ember: "#FF5A2B",
        sky: "#9FD8FF",
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        brutal: "6px 6px 0 0 #171021",
        "brutal-sm": "3px 3px 0 0 #171021",
        "brutal-lg": "10px 10px 0 0 #171021",
        "brutal-violet": "6px 6px 0 0 #6E3BFF",
      },
      borderWidth: {
        3: "3px",
        5: "5px",
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        "marquee-rev": "marquee-rev 34s linear infinite",
        float: "float 7s ease-in-out infinite",
        "spin-slow": "spin 22s linear infinite",
        blink: "blink 1.4s steps(2, start) infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-rev": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-14px) rotate(1deg)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
