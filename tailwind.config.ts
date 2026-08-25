import type { Config } from 'tailwindcss';

// Design tokens — "drafting table" identity for Tangent ERP.
// Named per the brief: graphite ground, warm chalk text, copper as the
// single working accent, verdigris (aged-copper green) for live/positive
// signals — echoing the tangent-line mark used throughout the UI.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#12151A',
        surface: '#1B1F26',
        'surface-raised': '#232830',
        chalk: '#EDEAE2',
        steel: '#8B93A1',
        copper: '#C97A4A',
        verdigris: '#6FA88C',
        rule: '#2B3038',
        danger: '#C4574A',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
