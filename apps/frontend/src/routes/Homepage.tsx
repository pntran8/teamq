import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import {useAuth0} from "@auth0/auth0-react";
import '@fontsource/pt-serif';
import '@fontsource/istok-web';
import GoogleMap3D from '../components/GoogleMap3D';
import { UserID } from '../components/UserID';
import { LuTriangleAlert } from "react-icons/lu";
import HandMotion from "../components/HandMotion.tsx";
import Disclaimer from "../components/Disclaimer.tsx";
import * as DialogPrimitive from '@radix-ui/react-dialog'
import RequestForm from "../components/RequestForm.tsx";
import {useSpeech} from "../components/SpeechContext";

const HomePage = () => {
    const {isAuthenticated, user, isLoading} = useAuth0();
    const navigate = useNavigate();
    const userID = UserID();
    const { startListening } = useSpeech();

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
        if (!isLoading) {
            if (isAuthenticated) {
                onLoad();
            }
        }
    }, [isLoading, isAuthenticated]);


    const handleGotoDirectory = () => navigate('/directory');

    //set state of pop-up to false
    const [disclaimerOpen, setDisclaimerOpen] = useState(false);
    const [voicePromptOpen, setVoicePromptOpen] = useState(false);
    const [micPermissionPopup, setMicPermissionPopup] = useState(true);

    //ensure that pop-up doesn't appear on homepage again after closing
    useEffect(() => {
        const closeDisclaimer =sessionStorage.getItem('disclaimerClosed');
        if(!closeDisclaimer){
            setDisclaimerOpen(true); //if disclaimer was never closed, open it
        }
    }, []);

    const closeDisclaimerHandler = () => {
        sessionStorage.setItem('disclaimerClosed', 'true');       //local host should remember that the disclaimer should be closed
        setDisclaimerOpen(false);
    };

    return (
        <>

            <div className="min-h-screen font-pt-serif animated-bg flex flex-col overflow-hidden">
                <HomePageHeader />

                <div className="relative flex-grow overflow-hidden rounded-2xl shadow-lg mt-0 mx-10 mb-10 z-10">
                    {/* background image with gradient overlay */}
                    <div className="absolute inset-0 z-0">
                        <div className="relative w-full h-full rounded-xl overflow-hidden">
                            <GoogleMap3D />
                            <div className="absolute inset-0 bg-linear-100 from-[#406464]/95 via-[#9BB8B9]/90 to-transparent z-10 pointer-events-none rounded-xl" />
                        </div>
                    </div>

                    {/* content */}
                    <div className="mt-20 relative z-10 max-w-2xl text-left flex flex-col justify-center items-start h-full pl-8">

                        <Disclaimer open={disclaimerOpen} onClose={closeDisclaimerHandler}>
                        </Disclaimer>

                        {micPermissionPopup && (
                            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 shadow-lg max-w-md text-center z-50">
                                <p className="text-lg font-semibold mb-4">
                                    Allow microphone access for voice navigation?
                                </p>
                                <div className="flex justify-center gap-4">
                                    <button
                                        onClick={() => {
                                            setMicPermissionPopup(false);
                                            setDisclaimerOpen(false);
                                            setVoicePromptOpen(true);
                                            startListening();
                                            setTimeout(() => stopListening(), 20000); // Auto-stop after 20s
                                        }}
                                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                    >
                                        Yes
                                    </button>
                                    <button
                                        onClick={() => setMicPermissionPopup(false)}
                                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                    >
                                        No
                                    </button>
                                </div>
                            </div>
                        )}

                        {voicePromptOpen && (
                            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
                                <div className="bg-[#D2DDD7] rounded-xl px-4 py-6 md:px-8 md:py-8 shadow-2xl max-w-2xl w-[85vw] md:w-full mx-auto text-center space-y-6 md:space-y-8">
                                    <h2 className="text-xl md:text-2xl font-bold text-gray-800">Voice Command Tutorial</h2>
                                    <p className="text-sm md:text-md text-gray-600">
                                        Use your voice to navigate through the app. For example:
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10 text-left">
                                        <div className="bg-[#f7f9f8] rounded-lg p-6 shadow-sm">
                                            <h3 className="font-semibold text-lg text-[#1e3d3d] mb-3">View the Map</h3>
                                            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                                <li>Say “main map” to open the 3D hospital map</li>
                                                <li>Say “directory” or “directories” to view departments</li>
                                            </ul>
                                        </div>

                                        <div className="bg-[#f7f9f8] rounded-lg p-6 shadow-sm">
                                            <h3 className="font-semibold text-lg text-[#1e3d3d] mb-3">Contact Staff</h3>
                                            <p className="text-sm text-gray-700">
                                                Say “contact” to visit the staff contact page
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-center">
                                        <button
                                            onClick={() => setVoicePromptOpen(false)}
                                            className="bg-[#1e3d3d] text-white px-6 py-2 md:px-8 md:py-3 rounded-full shadow hover:bg-[#295959] transition"
                                        >
                                            Got It
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}


                        <h1 className="text-white text-6xl md:text-4xl text-center font-istok-web mb-5 leading-snug drop-shadow-lg animate-fade-in">
                            Welcome to the <br />
                            Brigham and Women’s <br />
                            Hospital Home Page
                        </h1>
                        <p className="text-white text-md font-istok-web px-30 w-full mt-10 animate-fade-in">
                            <strong>Lost? Click here</strong>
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

                <HomePageFooter/>
            </div>
        </>
    );
};

export default HomePage;
