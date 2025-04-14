import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import { useAuth0 } from "@auth0/auth0-react";

const HomePage = () => {
    const { isAuthenticated } = useAuth0();
    const navigate = useNavigate();

    const handleGotoDirectory = () => navigate('/directory');

    return (
        <div className="min-h-screen font-poppins bg-[#9EC3C0] flex flex-col relative overflow-hidden">
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-[200%] h-full bg-[url('/wave.svg')] bg-repeat-x opacity-30 animate-[wave_10s_linear_infinite]" />
            </div>
            <HomePageHeader />

            <div className="relative flex-grow px-16 py-10 overflow-hidden bg-gradient-to-r from-[#e1f4f3] to-[#c2e9e6] backdrop-blur-md rounded-2xl shadow-lg m-8">
                {/* Background Image */}
                <div className="absolute top-0 right-0 w-3/5 h-full">
                    <img
                        src="/BHBuilding.svg"
                        alt="Hospital Building"
                        className="w-full h-full object-cover opacity-70 mix-blend-multiply"
                    />
                </div>

                {/* Content */}
                <div className="relative z-10 max-w-2xl text-left flex flex-col justify-center h-full">
                    <h1 className="text-gray-900 text-5xl md:text-6xl font-bold mb-6 leading-tight drop-shadow-lg">
                        Welcome to the <br />
                        Brigham and Women’s <br />
                        Hospital home page.
                    </h1>
                    <button
                        className="flex items-center bg-black text-white text-lg font-semibold py-3 px-6 rounded-full shadow hover:bg-gray-800 transition w-fit"
                        onClick={handleGotoDirectory}
                    >
                        View Directories
                        <span className="ml-2 text-2xl">→</span>
                    </button>
                </div>
            </div>

            <HomePageFooter />
        </div>
    );
};

export default HomePage;
