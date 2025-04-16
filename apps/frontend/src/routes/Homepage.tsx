import React, {useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import {useAuth0} from "@auth0/auth0-react";
import '@fontsource/pt-serif';
import '@fontsource/istok-web';
import GoogleMap3D from '../components/GoogleMap3D';
import { UserID } from '../components/UserID';

const HomePage = () => {
    const {isAuthenticated, user, isLoading} = useAuth0();
    const navigate = useNavigate();
    const userID = UserID();

    const onLoad = async () => {
        const hasVisited = localStorage.getItem('hasVisited');

        console.log("hasVisited", hasVisited);
        if (isAuthenticated) {
            // Make the API call to create employee
            await fetch('http://localhost:3001/api/employee', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eid: userID,
                    dept: user["https://brighamsandwomens.com/department"],
                    email: user?.email
                })
            });

            localStorage.setItem('hasVisited', 'true');
        }

        if (!isAuthenticated) {
            // Reset visit count when logged out
            localStorage.removeItem('hasVisited');
        }
    };

    useEffect(() => {
        console.log("====================in homepage use effect", isAuthenticated);
        console.log("====================in homepage use effect", isLoading);
        if (!isLoading && isAuthenticated) {
            onLoad();
        }
    },[isLoading, isAuthenticated]);


    const handleGotoDirectory = () => navigate('/directory');

    return (
        <div className="min-h-screen font-pt-serif animated-bg flex flex-col">
            <HomePageHeader />

            <div className="relative flex-grow overflow-hidden rounded-2xl shadow-lg m-10 z-10">
                {/* Background Image with Gradient Overlay */}
                <div className="absolute inset-0 z-0">
                    <div className="relative w-full h-full rounded-xl overflow-hidden">
                        <GoogleMap3D />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#406464]/95 via-white/70 to-transparent z-10 pointer-events-none rounded-xl" />
                    </div>
                </div>

                {/* Content */}
                <div className="mt-20 relative z-10 max-w-2xl text-left flex flex-col justify-center items-start h-full pl-8">
                    <h1 className="text-white text-6xl md:text-4xl text-center font-istok-web mb-5 leading-snug drop-shadow-lg animate-fade-in">
                        Welcome to the <br />
                        Brigham and Women’s <br />
                        Hospital Home Page
                    </h1>
                    <p className="text-white text-md font-istok-web px-30 w-full mt-10 animate-fade-in">
                        Lost? Click here
                    </p>
                    <button
                        className="mx-15 mt-1 flex items-center bg-[#121E14] text-white text-lg font-istok-web py-1 px-8 rounded-full shadow hover:bg-[#6A9091] transition animate-slide-in-left"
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
