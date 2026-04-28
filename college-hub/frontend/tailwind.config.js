export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { display: ['Outfit','sans-serif'], body: ['DM Sans','sans-serif'] },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06),0 4px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 6px rgba(0,0,0,0.07),0 12px 32px rgba(37,99,235,0.12)',
      }
    }
  },
  plugins: []
}
