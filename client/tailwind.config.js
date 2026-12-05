/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        midnight: '#080B18',
        indigoDeep: '#10152B',
        surface: '#171D35',
        violetElectric: '#8B5CF6',
        purpleVibrant: '#A78BFA',
        cyanAccent: '#22D3EE',
        blueElectric: '#3B82F6',
        coralRed: '#FB7185',
        amberWarn: '#FBBF24',
        emeraldOk: '#34D399',
      },
      boxShadow: {
        glowViolet: '0 0 30px -6px rgba(139, 92, 246, 0.35)',
        glowCyan: '0 0 28px -6px rgba(34, 211, 238, 0.3)',
        glass: '0 8px 32px rgba(4, 7, 19, 0.55)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        scan: 'scanLine 1.8s ease-in-out infinite',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' },
        },
      },
    },
  },
  plugins: [],
};
