/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"','Inter','ui-sans-serif','system-ui'] },
      colors: {
        chatcart: {
          green: '#00b14f',
          dark: '#002f34',
          light: '#f2f4f5',
          accent: '#23e5db',
          yellow: '#ffce32'
        },
        cc: '#00b14f',
        ccdark: '#0b1b1a',
        ccink: '#122423',
        ccmint: '#e8fbf1',
        ccyellow: '#ffd23f',
        ccsoft: '#f4f6f5',
        ccmuted: '#687774',
      },
      boxShadow: {
        'card': '0 2px 14px rgba(16,40,36,.07)',
        'cardh': '0 10px 30px rgba(16,40,36,.10)',
        'fab': '0 8px 24px rgba(0,177,79,.35)'
      },
      borderRadius: { '2xl2': '20px' }
    },
  },
  plugins: [],
}
