/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./views/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./context/**/*.{js,ts,jsx,tsx}",
    "./viewModels/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#ff433d',
          secondary: '#da00a2',
          accent: '#959595',
        },
      },
      boxShadow: {
        soft: '0 20px 35px -15px rgba(15, 23, 42, 0.25)',
      },
    },
  },
  plugins: [],
}
