import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#050816',
        navy: '#080D1B',
        surface: '#10182B',
        electric: '#318BFF',
        cyan: '#39DFFF',
        violet: '#8857FF',
        lavender: '#B18CFF',
        ink: '#F4F7FF',
        secondary: '#A8B3CC',
        muted: '#6E7891',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
        display: ['var(--font-display)', 'Inter', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(49,139,255,.15), 0 24px 80px rgba(0,0,0,.42), 0 0 60px rgba(49,139,255,.08)',
        'glow-cyan': '0 0 40px rgba(57,223,255,.16)',
      },
      animation: {
        scan: 'scan 4s ease-in-out infinite',
        pulseSoft: 'pulseSoft 3s ease-in-out infinite',
        drift: 'drift 16s ease-in-out infinite alternate',
        dash: 'dash 3s linear infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(-10%)', opacity: '0' },
          '15%, 85%': { opacity: '1' },
          '50%': { transform: 'translateY(110%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '.45' },
          '50%': { opacity: '1' },
        },
        drift: {
          from: { transform: 'translate3d(-2%, -1%, 0) scale(1)' },
          to: { transform: 'translate3d(3%, 2%, 0) scale(1.06)' },
        },
        dash: {
          to: { strokeDashoffset: '-24' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
