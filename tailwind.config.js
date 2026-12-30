/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#050508',
          900: '#0a0a12',
          850: '#0e0e18',
          800: '#14141f',
          700: '#1c1c2b',
          600: '#262637',
          500: '#34344a',
        },
        ink: {
          DEFAULT: '#f4f4f8',
          dim: '#9d9db3',
          faint: '#6b6b82',
        },
        glow: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#5457e5',
          700: '#4649c9',
        },
        violet: {
          glow: '#8b5cf6',
        },
        success: {
          DEFAULT: '#34d399',
          dim: '#0d3b2e',
        },
        warn: {
          DEFAULT: '#fbbf24',
          dim: '#4a3a10',
        },
        danger: {
          DEFAULT: '#f87171',
          dim: '#4c1d1d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-sm': '0 0 12px rgba(99,102,241,0.35)',
        glow: '0 0 24px rgba(99,102,241,0.4), 0 0 48px rgba(139,92,246,0.18)',
        'glow-lg': '0 0 40px rgba(99,102,241,0.45), 0 0 90px rgba(139,92,246,0.25)',
        card: '0 8px 32px rgba(0,0,0,0.45)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.35s ease-out both',
        'scale-in': 'scaleIn 0.25s ease-out both',
        'spin-slow': 'spin 2.4s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
