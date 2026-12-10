/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#20213b",
        paper: "#f7f5f0",
        brand: { 50: "#f0efff", 100: "#e5e3ff", 500: "#625bd6", 600: "#5149c5", 700: "#40399f" },
        amber: { 50: "#fff8e8", 100: "#ffedc2", 500: "#e8a72e", 600: "#cc891b" },
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 12px 40px rgba(32,33,59,.07)" },
    },
  },
  plugins: [],
};
