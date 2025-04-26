import type { Config } from 'tailwindcss';

const config: Config = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    /*
    theme: {
        extend: {
            colors: {
                blue:"rgba(0,0,0,0)",

                'dark-bg': '#1E1E1E',
                'dark-main': '#395957',
                'dark-font-color':'#D7E4E2'
            },
        },
    },*/
    plugins: [],
    theme: {
        extend: {
            colors: {
                primarybg: "var(--color-bg-primary)",
                primaryCol: "var(--color-other-mid)",
                primaryText: "var(--color-font-primary)",
                secondaryText: "var(--color-font-secondary)",
                whiteText: "var(--color-font-white)",

            },
        },
    },
};

export default config