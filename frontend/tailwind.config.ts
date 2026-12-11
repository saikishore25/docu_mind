import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17211f',
        muted: '#71807a',
        line: '#e8eeea',
        canvas: '#f7f9f7',
        brand: '#286b55',
        soft: '#eaf3ee',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(26,52,42,.06)',
      },
    },
  },
  plugins: [],
};

export default config;
