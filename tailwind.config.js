/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // This defines your custom colors
      colors: {
        'navy-dark': '#0f172a',
        glass: 'rgba(30, 41, 59, 0.8)'
      }
    }
  },
  plugins: []
}
