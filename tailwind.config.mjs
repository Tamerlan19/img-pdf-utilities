/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', '"Plus Jakarta Sans"', 'ui-serif', 'serif'],
      },
      colors: {
        ink: '#17211d',
        paper: '#f8f4eb',
        moss: '#526b54',
        clay: '#b85f42',
        oat: '#eadfca',
        night: '#111714',
      },
      boxShadow: {
        soft: '0 20px 80px rgba(23, 33, 29, 0.12)',
        card: '0 12px 30px rgba(23, 33, 29, 0.08)',
      },
      backgroundImage: {
        'grain-light':
          'radial-gradient(circle at 20% 20%, rgba(184, 95, 66, 0.18), transparent 28%), radial-gradient(circle at 78% 8%, rgba(82, 107, 84, 0.18), transparent 24%), linear-gradient(135deg, #f8f4eb 0%, #efe3ce 100%)',
        'grain-dark':
          'radial-gradient(circle at 18% 18%, rgba(184, 95, 66, 0.20), transparent 28%), radial-gradient(circle at 82% 6%, rgba(119, 151, 122, 0.16), transparent 26%), linear-gradient(135deg, #111714 0%, #1b241f 100%)',
      },
    },
  },
  plugins: [],
};

