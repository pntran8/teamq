import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import {useAuth0} from "@auth0/auth0-react";
import '@fontsource/pt-serif';
import '@fontsource/istok-web';

const HomePage = () => {
    const {isAuthenticated} = useAuth0();
    const navigate = useNavigate();

    const handleGotoDirectory = () => navigate('/directory');

    return (
        <div className="min-h-screen font-pt-serif bg-[url('/BG_1.svg')] bg-cover bg-no-repeat bg-center flex flex-col">
            <HomePageHeader />

            <div className="relative flex-grow px-16 py-10 overflow-hidden bg-gradient-to-r from-[#78ABAF] to-[#D0E2E6] backdrop-blur-md rounded-2xl shadow-lg m-8">
                {/* Background Image */}
                <div className="absolute top-0 right-0 w-3/5 h-full">
                    <img
                        src="/BHBuilding.svg"
                        alt="Hospital Building"
                        className="w-full h-full object-cover opacity-70 mix-blend-multiply"
                    />
                </div>

                {/* Content */}
                <div className="mt-10 relative z-10 max-w-2xl text-left flex flex-col justify-center items-start h-full pl-8">
                    <h1 className="text-white text-3xl md:text-4xl text-center font-istok-web mb-6 leading-snug drop-shadow-lg animate-fade-in">
                        Welcome to the <br />
                        Brigham and Women’s <br />
                        Hospital Home Page
                    </h1>
                    <button
                        className="mx-14 mt-12 flex items-center bg-[#121E14] text-white text-lg font-istok-web py-1 px-8 rounded-full shadow hover:bg-[#6A9091] transition animate-slide-in-left"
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
