import React from 'react';
import { Link } from 'react-router-dom';
import ProfileIcon from './ProfileIcon.tsx';
import VoiceInput from "./VoiceInput.tsx";

const LogoBanner = () => {
    return (
        <div className="bg-home-header w-full">
            <div className="flex items-center justify-between h-15 max-w-screen-xl mx-auto w-full px-6 min-w-0">
                {/* Logo links to homepage */}
                <Link to="/">
                    <img src="/Group_3.svg" alt="logo" className="h-6.5 cursor-pointer" />
                </Link>


                {/* Profile icon section (right-aligned) */}
                <div className="flex items-center space-x-4">
                    <div className="relative w-12"> {/* Fixed width for VoiceInput */}
                        <VoiceInput />
                    </div>
                    <ProfileIcon />
                </div>
            </div>
        </div>
    );
};

export default LogoBanner;