/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                'inter': ['Inter', 'sans-serif'],
                'serif-elegant': ['Playfair Display', 'serif'],
                'calligraphy': ['Pinyon Script', 'cursive'],
            },
            colors: {
                'architect': {
                    'obsidian': '#0f172a',
                    'emerald': '#059669',
                }
            }
        },
    },
    plugins: [],
}
