// eslint-disable-next-line @typescript-eslint/no-var-requires
const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: 'jit',
  // Touch screens would otherwise keep the hover style after a tap
  future: { hoverOnlyWhenSupported: true },
  content: [
    './node_modules/react-tailwindcss-datepicker-sct/dist/index.esm.js',
    './src/pages/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      transitionProperty: {
        'max-height': 'max-height',
        width: 'width',
      },
      fontFamily: {
        sans: ['Archivo', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        // Neutral charcoal: posters and backdrops bring the color
        gray: {
          50: '#f7f7f8',
          100: '#ececef',
          200: '#dadadf',
          300: '#bdbdc6',
          400: '#9c9ca8',
          500: '#7b7b88',
          600: '#4b4b56',
          700: '#33333c',
          800: '#212128',
          900: '#141418',
        },
        // Cobalt, from the blue end of the Plexify chevron
        indigo: {
          100: '#e3e8ff',
          200: '#c5cfff',
          300: '#a3b3ff',
          400: '#7f95ff',
          500: '#5b75ff',
          600: '#3451ee',
          700: '#263fc9',
          800: '#1f339f',
          900: '#1a2a7c',
        },
        // The two ends of the logo gradient
        brand: {
          red: '#e00000',
          blue: '#2038c8',
        },
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: theme('colors.gray.300'),
            a: {
              color: theme('colors.indigo.400'),
              '&:hover': {
                color: theme('colors.indigo.300'),
              },
            },

            h1: {
              color: theme('colors.gray.300'),
            },
            h2: {
              color: theme('colors.gray.300'),
            },
            h3: {
              color: theme('colors.gray.300'),
            },
            h4: {
              color: theme('colors.gray.300'),
            },
            h5: {
              color: theme('colors.gray.300'),
            },
            h6: {
              color: theme('colors.gray.300'),
            },

            strong: {
              color: theme('colors.gray.400'),
            },

            code: {
              color: theme('colors.gray.300'),
            },

            figcaption: {
              color: theme('colors.gray.500'),
            },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
  ],
};
