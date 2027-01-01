import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        imperial: {
          bg: '#121316',
          panel: '#181A1F',
          block: '#1E2128',
          platinum: '#F2F2F2',
          steel: '#8E929B',
          gold: '#C5A059',
          goldLight: '#DFC07A',
          emerald: '#2ECC71',
          amber: '#F39C12',
          crimson: '#E74C3C',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      backgroundImage: {
        'tactical-grid':
          'linear-gradient(to right, rgba(197, 160, 89, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(197, 160, 89, 0.04) 1px, transparent 1px)',
        'imperial-gold-grad': 'linear-gradient(135deg, #C5A059 0%, #DFC07A 100%)',
      },
      backgroundSize: {
        'grid-24': '24px 24px',
      },
    },
  },
  plugins: [],
};

export default config;
