/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rehab: {
          primary: '#244435',        // Deep Forest Green
          'primary-panel': '#2D4F3E',// Hero Panel Forest Green
          'primary-dark': '#193126', // Darker Forest
          'primary-light': '#E6F0EC',// Soft Sage tint
          sage: '#5E8370',           // Muted Sage Green
          'sage-light': '#7A9E8B',   // Lighter Sage
          arc: '#2D6A5A',            // Curved movement arc
          bg: '#F7F6F2',             // Warm Off-White / Alabaster
          surface: '#FFFFFF',        // Pure White card
          'surface-muted': '#EFECE6',// Subtle warm stone muted surface
          'surface-sage': '#E6F0EC', // Soft Sage card tint
          'surface-cream': '#F4EFE6',// Warm Cream card tint
          'surface-slate': '#ECEEF6',// Soft Lavender-Slate tint
          text: '#18221D',           // Deep Forest Charcoal
          'text-secondary': '#526058',// Soft Charcoal-Sage
          'text-muted': '#78857D',   // Muted Grey-Sage
          border: '#E4E2DC',         // Border soft
          'border-subtle': '#ECEAE4',// Border subtle
          amber: '#C88A2B',          // Restrained Warning Amber
          'amber-bg': '#FDF3E1',
          danger: '#B84A4A',         // Muted Medical Danger
          'danger-bg': '#FCEAEA',
          success: '#2E6F4E',        // Clinical Success Green
          'success-bg': '#E5F2EC',
          'pose-blue': '#4A90D9',    // Left-side skeleton
          'pose-amber': '#E89846',   // Right-side skeleton
          'pose-white': '#F8FAFC',   // Axial skeleton
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(24, 34, 29, 0.05), 0 1px 2px -1px rgba(24, 34, 29, 0.05)',
        card: '0 4px 16px -2px rgba(24, 34, 29, 0.06), 0 2px 6px -2px rgba(24, 34, 29, 0.04)',
        panel: '0 10px 25px -5px rgba(24, 34, 29, 0.08), 0 8px 10px -6px rgba(24, 34, 29, 0.04)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
