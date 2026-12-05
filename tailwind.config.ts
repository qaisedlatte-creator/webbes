import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0A',
        paper: '#F0F0EC',
        accent: {
          DEFAULT: '#1FB259', // fills, always with ink text (white on green fails AA)
          hover: '#1A9E4F',
          press: '#178C46',
          text: '#137A3E', // links, prices, selected states, focus ring on white
          deep: '#0F5C2E', // link hover on white
          bright: '#2BD46E', // link hover on dark
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-dm-sans)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        jakarta: ['var(--font-plus-jakarta)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
