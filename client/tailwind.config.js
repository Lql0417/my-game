/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-red': '#ff0040',
        'cyber-blue': '#00f0ff',
        'cyber-purple': '#b000ff',
        'dark-bg': '#0a0a0f',
        'dark-card': '#12121a',
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #ff0040, 0 0 10px #ff0040' },
          '100%': { boxShadow: '0 0 20px #ff0040, 0 0 30px #ff0040' },
        }
      }
    },
  },
  plugins: [],
}
