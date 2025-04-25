import type { Config } from 'tailwindcss';

const config: Config = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                blue:"rgba(0,0,0,0)",
            },
        },
    },
    plugins: [],
    darkMode: "class"
}

export default config