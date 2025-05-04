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
import { TypeAnimation } from 'react-type-animation';

// Helper for TTS prompt
const speakText = (text: string, onEnd?: () => void) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    if (onEnd) utterance.onend = onEnd;
    synth.speak(utterance);
};

const HomePage = () => {
    const {isAuthenticated, user, isLoading} = useAuth0();
    const navigate = useNavigate();
    const userID = UserID();

    const { transcript, isListening, startListening, stopListening, setTranscript } = useSpeech();

    const [disclaimerOpen, setDisclaimerOpen] = useState(false);
    const [showMicTooltip, setShowMicTooltip] = useState(false);

    // API call to create employee once per visit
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
    //const [disclaimerOpen, setDisclaimerOpen] = useState(false);

    //ensure that pop-up doesn't appear on homepage again after closing
    useEffect(() => {
        const closeDisclaimer =sessionStorage.getItem('disclaimerClosed');
        if(!closeDisclaimer){
            setDisclaimerOpen(true);          //if disclaimer was never closed, open it
        }
    }, []);

    const closeDisclaimerHandler = () => {
        sessionStorage.setItem('disclaimerClosed', 'true');       //local host should remember that the disclaimer should be closed
        setDisclaimerOpen(false);
    };

    // After closing disclaimer, prompt with TTS + mic
    useEffect(() => {
        if (
            !disclaimerOpen &&
            sessionStorage.getItem('voiceConsent') === null &&
            sessionStorage.getItem('voicePrompted') === null
        ) {
            speakText(
                "Welcome to the Brigham and Women's Hospital website. Would you like to continue using voice input?",
                () => {
                    sessionStorage.setItem('voicePrompted', 'true');
                    startListening();
                }
            );
        }
    }, [disclaimerOpen]);

    // handles response to voice prompt
    useEffect(() => {
        const normalized = transcript.toLowerCase();
        if (!isListening || sessionStorage.getItem('voiceConsent') !== null) return;

        if (normalized.includes("yes") || normalized.includes("yeah")) {
            sessionStorage.setItem('voiceConsent', 'true');
            //setTranscript('');
        } else if (normalized.includes("no")) {
            sessionStorage.setItem('voiceConsent', 'false');
            stopListening();
            //setTranscript('');
            setShowMicTooltip(true);
            navigate("/"); // ensures user stays on homepage
        }
    }, [transcript]);

    // tooltip auto-hide after 5s
    useEffect(() => {
        if (showMicTooltip) {
            const timer = setTimeout(() => setShowMicTooltip(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [showMicTooltip]);

    return (
        <div className="min-h-screen font-pt-serif animated-bg flex flex-col overflow-hidden">
            <HomePageHeader />

            {showMicTooltip && (
                <div className="absolute top-2 right-4 bg-black text-white px-4 py-2 rounded shadow-lg z-50 animate-pulse">
                    Click mic to enable voice input again
                </div>
            )}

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
                    <Disclaimer open={disclaimerOpen} onClose={closeDisclaimerHandler} />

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

                <div className="mt-auto">
                    <HomePageFooter/>
            </div>
        </div>
    );
};

export default HomePage;
