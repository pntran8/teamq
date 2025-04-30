import React from 'react';
import { Link } from 'react-router-dom';
import "@fontsource/istok-web";

const HomePageFooter = () => {
    return (
        <div className="bottom-0 bg-[#6D9396] h-14 text-white font-istok-web flex items-center justify-between px-6 text-sm font-semibold">
            <h4 className="font-bold">© 2025 Brigham and Women's Hospital</h4>
            <Link to="/about" className="hover:underline">
                About Us
            </Link>
        </div>
    );
};

export default HomePageFooter;