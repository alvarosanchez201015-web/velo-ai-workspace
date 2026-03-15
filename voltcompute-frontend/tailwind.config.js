/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#191C1F', // Shark: Deep warm charcoal
                surface: '#22282F',    // Slightly lighter for cards
                primary: '#7F84F6',    // Cornflower Blue
                secondary: '#9539F2',  // Soft Purple
                success: '#BFFF37',    // Lime
                text: {
                    main: '#FFFFFF',
                    muted: '#9CA3AF'
                },
                border: '#273140',     // Subtle gray border
            },
            fontFamily: {
                sans: ['"Inter Tight"', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            borderRadius: {
                'xl': '1rem',      // 16px
                '2xl': '1.5rem',   // 24px
                '3xl': '2rem',     // 32px
            },
            boxShadow: {
                'soft': '0 4px 20px -5px rgba(0, 0, 0, 0.3)',
            }
        },
    },
    plugins: [],
}
