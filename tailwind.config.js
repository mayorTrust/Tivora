/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#020617',
          dark: '#010309',
          light: '#0F172A',
          card: '#090D1A',
        },
        accent: {
          DEFAULT: '#D4AF37', // Champagne Gold
          light: '#F3E5AB',
          dark: '#AA820A',
          glow: 'rgba(212, 175, 55, 0.35)',
        },
        neutral: {
          DEFAULT: '#E5E7EB',
          muted: '#9CA3AF',
          dark: '#4B5563',
        }
      },
      fontFamily: {
        display: ['Cinzel', 'Playfair Display', 'Inter', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 15s linear infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(212, 175, 55, 0.2)' },
          '50%': { boxShadow: '0 0 30px rgba(212, 175, 55, 0.5)' },
        }
      }
    },
  },
  plugins: [],
}
