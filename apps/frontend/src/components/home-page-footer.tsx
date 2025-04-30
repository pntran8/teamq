import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import "@fontsource/istok-web";

interface HomePageFooterProps{
    setOpen: (open: boolean) => void;
}

const HomePageFooter:React.FC<HomePageFooterProps> = ({setOpen}) => {
    return (
        <div className="bottom-0 bg-[#6D9396] h-14 text-white font-istok-web flex items-center justify-between px-6 text-sm font-semibold">
            <h4 className="font-bold">© 2025 Brigham and Women's Hospital</h4>
            <div className="flex items-center justify-end gap-4">
                <Link to="/about" className="hover:underline">
                    About Us
                </Link>
                <button
                    type="button"
                    className="hover:underline"
                    onClick={(e) => setOpen(true)}
                >
                    Tutorial
                </button>
                <Link to="/credit" className="hover:underline">
                    Credit
                </Link>
            </div>
        </div>
    );
};

export default HomePageFooter;