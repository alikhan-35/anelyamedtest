import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#233043",
        mist: "#f6f8fb",
        skysoft: "#dceeff",
        mintsoft: "#dff6ee",
        rosesoft: "#fde7ef",
        lavsoft: "#ece8ff"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(43, 61, 92, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
