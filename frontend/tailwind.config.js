/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        amazon: {
          nav: '#131921',
          subnav: '#232f3e',
          orange: '#ff9900',
          yellow: '#febd69',
          blue: '#146eb4',
          link: '#007185',
          gold: '#de7921',
          bg: '#eaeded',
          card: '#ffffff',
          dark: '#0f1111'
        }
      }
    },
  },
  plugins: [],
}
