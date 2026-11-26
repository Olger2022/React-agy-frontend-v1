/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#0066CC",
        secondary: "#FF9800",
        accent: "#4CAF50",
        muted: "#F5F5F5",
      },
      fontFamily: {
        sans: [""Roboto", "Helvetica", "Arial", "sans-serif"]
      }
    }
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        logrono: {
          primary: "#0066CC",
          "primary-content": "#FFFFFF",
          secondary: "#FF9800",
          "secondary-content": "#FFFFFF",
          accent: "#4CAF50",
          neutral: "#111827",
          "base-100": "#FFFFFF",
          info: "#2094f3",
          success: "#009688",
          warning: "#ff9800",
          error: "#f44336",
        },
      },
      "dark",
    ],
  },
};
