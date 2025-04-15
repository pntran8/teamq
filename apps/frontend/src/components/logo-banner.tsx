import React from 'react';
import { Link } from 'react-router-dom';
import ProfileIcon from './ProfileIcon.tsx';

const LogoBanner = () => {
    return (
        <div className="flex items-center bg-home-header h-20 w-full px-4">
            {/* Logo links to homepage */}
            <Link to="/">
                <img src="/Group_3.svg" alt="logo" className="h-10 cursor-pointer" />
            </Link>

            {/* Profile icon section (right-aligned) */}
            <div className="flex justify-end ml-200">
                <ProfileIcon />
            </div>
        </div>
    );
};

export default LogoBanner;