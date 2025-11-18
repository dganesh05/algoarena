/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                pixel: ['"Press Start 2P"', 'cursive'],
                mono: ['"Courier New"', 'monospace'],
            },
            colors: {
                retro: {
                    bg: '#E8E8E8',        // Light grey background
                    panel: '#D4D0C8',     // Windows 98 grey
                    border: '#808080',    // Classic grey border
                    active: '#000080',    // Windows blue
                    text: '#000000',
                    accent: '#008080',    // Teal accent
                    success: '#008000',   // Classic green
                    error: '#FF0000',     // Classic red
                    warning: '#FFFF00',   // Classic yellow
                    dark: {
                        bg: '#1A1A1A',
                        panel: '#2D2D2D',
                        border: '#404040',
                        text: '#E0E0E0',
                    }
                }
            },
        },
    },
    plugins: [],
}