/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#050b1c",
          900: "#0a142e",
          800: "#101c3d",
          700: "#1a2a52",
        },
        accent: {
          DEFAULT: "#2f6bff",
          light: "#6b93ff",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Sora", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
