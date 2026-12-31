/** @type {import('tailwindcss').Config} */
const withOpacity = (variable) => `rgb(var(${variable}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Driven by CSS custom properties set per-organization at runtime (see
        // context/OrgContext.jsx), with platform-default fallback values defined
        // on :root in index.css. This lets every `brand-*`/`accent-*` utility retint
        // the whole storefront for a given org without a rebuild.
        brand: {
          50: withOpacity('--brand-50'),
          100: withOpacity('--brand-100'),
          200: withOpacity('--brand-200'),
          300: withOpacity('--brand-300'),
          400: withOpacity('--brand-400'),
          500: withOpacity('--brand-500'),
          600: withOpacity('--brand-600'),
          700: withOpacity('--brand-700'),
          800: withOpacity('--brand-800'),
          900: withOpacity('--brand-900'),
        },
        accent: {
          50: withOpacity('--accent-50'),
          100: withOpacity('--accent-100'),
          200: withOpacity('--accent-200'),
          300: withOpacity('--accent-300'),
          400: withOpacity('--accent-400'),
          500: withOpacity('--accent-500'),
          600: withOpacity('--accent-600'),
          700: withOpacity('--accent-700'),
          800: withOpacity('--accent-800'),
          900: withOpacity('--accent-900'),
        },
      },
      boxShadow: {
        glow: '0 8px 30px -8px rgb(var(--brand-600) / 0.45)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, rgb(var(--brand-600)), rgb(var(--accent-500)))',
        'brand-gradient-soft': 'linear-gradient(135deg, rgb(var(--brand-50)), rgb(var(--accent-50)))',
      },
    },
  },
  plugins: [],
};
