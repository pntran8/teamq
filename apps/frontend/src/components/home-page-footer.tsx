import React from 'react';
import { Link } from 'react-router-dom';
import "@fontsource/istok-web";

const HomePageFooter = () => {
    return (
        <footer className="bottom-0 bg-[#6D9396] h-auto text-white font-istok-web flex flex-col sm:flex-row items-center justify-between px-6 text-sm font-semibold py-4">
            <h4 className="font-bold">© 2025 Brigham and Women's Hospital</h4>
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-4">
                <Link to="/about" className="hover:underline">
                    About Us
                </Link>
                <Link to="/credit" className="hover:underline">
                    Credits
                </Link>
            </div>
        </footer>
    );
};

export default HomePageFooter;