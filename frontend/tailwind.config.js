/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e1f5ff',
          100: '#b3e5ff',
          200: '#80d4ff',
          300: '#4dc3ff',
          400: '#26b6ff',
          500: '#00a9ff',
          600: '#0098e6',
          700: '#0084cc',
          800: '#0070b3',
          900: '#004d80',
        },
        secondary: {
          50: '#fff4e1',
          100: '#ffe4b3',
          200: '#ffd380',
          300: '#ffc24d',
          400: '#ffb526',
          500: '#ffa800',
          600: '#e69700',
          700: '#cc8400',
          800: '#b37200',
          900: '#804d00',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}

// Made with Bob
