/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#B42332',
          dark: '#182322',
          light: '#FDE9E6',
          soft: '#E7A09D',
          white: '#FFFFFF',
          darkBg: '#F7F8F5',
          darkCard: '#FFFFFF',
          darkBorder: '#E5E9E4'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Lufga', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Lufga', 'sans-serif']
      },
      boxShadow: {
        'brand-glow': '0 12px 30px -5px rgba(180, 35, 50, 0.24)',
        'card-soft': '0 10px 30px -4px rgba(24, 35, 34, 0.08)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem'
      }
    },
  },
  plugins: [],
}

