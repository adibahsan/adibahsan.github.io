/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /** The page. Mirrored by the pre-paint style in index.html. */
        paper: '#FFFFFF',
        /** A second surface on it, for insets and drawing boards. */
        mist: '#F4F4F1',
        /** Type, outlines and hard shadows. Also the ground of the about panel. */
        ink: '#141414',
        /** Supporting text on paper and mist. */
        muted: '#6B6B66',
        /** The second tone of a two-tone heading. Large type only. */
        quiet: '#8C8C87',
        /** The one accent: links, focus, and the point of a drawing. */
        brand: '#1F3DFF',
        /** Done, passed, copied. */
        lime: '#AADF37',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
        hand: ['Reenie Beanie', 'cursive'],
      },
    },
  },
  plugins: [],
}
