/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Paleta de colores del proyecto (proporcionada por el equipo) */
        brand: {
          white: "#FFFFFF",
          yellow: "#FEC000",
          cyan: "#009DCD",
          navy: "#052845",
          gray: "#8b8b8b",
        },
        primary: {
          DEFAULT: "#009DCD",
        },
        accent: {
          DEFAULT: "#FEC000",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
