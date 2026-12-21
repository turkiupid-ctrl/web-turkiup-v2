/** @type {import('tailwindcss').Config} */
module.exports = {
  blocklist: ["overline"],
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Outfit", "sans-serif"],
        body: ['"DM Sans"', "sans-serif"],
        script: ["Caveat", "cursive"],
      },
      colors: {
        paper: "#F6F6F0",
        navy: "#0B0D1A",
        lime: "#CDF500",
        orange: "#FF6B35",
        slate2: "#64748B",
        line: "#E2E8F0",
        mint: "#F7FEE7",
        warmgray: "#EFEFE6",
      },
      boxShadow: {
        card: "0 20px 40px -28px rgba(11, 13, 26, 0.45)",
        soft: "0 8px 24px -16px rgba(11, 13, 26, 0.22)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
