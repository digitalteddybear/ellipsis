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
                background: "var(--background)",
                foreground: "var(--foreground)",
                "cyber-black": "#0a0a0a",
                "cyber-gray": "#1a1a1a",
                "neon-blue": "#00f3ff",
                "neon-purple": "#bc13fe",
                "neon-green": "#0aff0a",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "cyber-grid": "linear-gradient(to right, #1a1a1a 1px, transparent 1px), linear-gradient(to bottom, #1a1a1a 1px, transparent 1px)",
            },
            animation: {
                "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "glow": "glow 2s ease-in-out infinite alternate",
            },
            keyframes: {
                glow: {
                    "0%": { boxShadow: "0 0 5px #00f3ff, 0 0 10px #00f3ff" },
                    "100%": { boxShadow: "0 0 20px #00f3ff, 0 0 30px #00f3ff" },
                },
            },
            boxShadow: {
                neon: "0 0 10px rgba(0, 255, 255, 0.2)",
            },
        },
    },
    plugins: [],
};
export default config;
