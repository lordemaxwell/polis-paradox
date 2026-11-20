/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: "#F9F6F0",
        cake: {
          crust: "#D97706",
          cream: "#FEF3C7",
          strawberry: "#F43F5E",
          chocolate: "#451A03"
        },
        doodle: {
          black: "#262626",
          blue: "#3B82F6",
          orange: "#F97316",
          green: "#10B981"
        }
      },
      fontFamily: {
        doodle: ['"Comic Sans MS"', '"Chalkboard SE"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
