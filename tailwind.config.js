/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  important: true, // This makes all Tailwind utilities use !important
  theme: {
    extend: {},
  },
  plugins: [],
}
