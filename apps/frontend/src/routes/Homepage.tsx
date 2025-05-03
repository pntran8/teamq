import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import { useAuth0 } from "@auth0/auth0-react";
import GoogleMap3D from '../components/GoogleMap3D';
import { UserID } from '../components/UserID';
import Disclaimer from "../components/Disclaimer.tsx";
import { useSpeech } from "../components/SpeechContext";
import HandMotion from '../components/HandMotion';


const HomePage = () => {
    const { isAuthenticated, user, isLoading } = useAuth0();
    const navigate = useNavigate();
    const userID = UserID();

    const {
        startListening,
        stopListening,
        isListening,
        transcript
    } = useSpeech();

    const [disclaimerOpen, setDisclaimerOpen] = useState(false);
    const [voicePromptOpen, setVoicePromptOpen] = useState(false);
    const [handMotionEnabled, setHandMotionEnabled] = useState(false);
    const mapRef = useRef(null);

    const onLoad = async () => {
        const hasVisited = localStorage.getItem('hasVisited');
        if (isAuthenticated) {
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
        } else {
            localStorage.removeItem('hasVisited');
        }
    };

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            onLoad();
        }
    }, [isLoading, isAuthenticated]);

    useEffect(() => {
        const disclaimerClosed = sessionStorage.getItem('disclaimerClosed');
        if (!disclaimerClosed) {
            setDisclaimerOpen(true);
        }

        const voicePref = sessionStorage.getItem('voicePref');
        if (voicePref === 'yes') {
            startListening();
        } else if (voicePref === 'hand') {
            stopListening();
            setHandMotionEnabled(true);
        }
    }, []);

    useEffect(() => {
        const voicePref = sessionStorage.getItem('voicePref');
        if (voicePref) return;

        const lowerTranscript = transcript.toLowerCase();

        if (lowerTranscript.includes("voice") || lowerTranscript.includes("yes")) {
            handleVoicePromptResponse("yes");
        } else if (lowerTranscript.includes("hand")) {
            handleVoicePromptResponse("hand");
        } else if (lowerTranscript.includes("no")) {
            handleVoicePromptResponse("no");
        }
    }, [transcript]);

    useEffect(() => {
        const voicePref = sessionStorage.getItem('voicePref');
        if (voicePref === 'yes' && !isListening) {
            startListening();
        }
    }, [isListening]);

    const handleVoicePromptResponse = (answer: string) => {
        sessionStorage.setItem('voicePref', answer);
        setVoicePromptOpen(false);

        if (answer === 'yes') {
            const utterance = new SpeechSynthesisUtterance("Voice input enabled.");
            utterance.lang = 'en-US';
            utterance.rate = 1;
            utterance.onend = () => {
                startListening();
            };
            window.speechSynthesis.speak(utterance);
        } else {
            stopListening();

            if (answer === 'hand') {
                const utterance = new SpeechSynthesisUtterance("Hand motion enabled.");
                utterance.lang = 'en-US';
                utterance.rate = 1;
                utterance.onend = () => {
                    setHandMotionEnabled(true);
                };
                window.speechSynthesis.speak(utterance);
            } else {
                const utterance = new SpeechSynthesisUtterance("Voice input disabled.");
                utterance.lang = 'en-US';
                utterance.rate = 1;
                window.speechSynthesis.speak(utterance);
            }
        }
    };

    const closeDisclaimerHandler = () => {
        sessionStorage.setItem('disclaimerClosed', 'true');
        setDisclaimerOpen(false);

        setTimeout(() => {
            window.speechSynthesis.cancel();
            const prompt = new SpeechSynthesisUtterance(
                "Welcome to the unofficial Brigham and Women's Hospital website." +
                "Would you like to use voice input or hand motion?"
            );
            prompt.lang = 'en-US';
            prompt.rate = 1;
            prompt.voice = speechSynthesis.getVoices().find(v => v.lang === 'en-US') || null;

            window.speechSynthesis.speak(prompt);
            startListening();
            setVoicePromptOpen(true);
        }, 300);
    };

    const handleGotoDirectory = () => navigate('/directory');

    return (
        <div className="min-h-screen font-pt-serif animated-bg flex flex-col overflow-hidden">
            <HomePageHeader />

            <div className="relative flex-grow overflow-hidden rounded-2xl shadow-lg mt-0 mx-10 mb-10 z-10">
                <div className="absolute inset-0 z-0">
                    <div className="relative w-full h-full rounded-xl overflow-hidden">
                        <GoogleMap3D mapRef={mapRef} />
                        <div className="absolute inset-0 bg-linear-100 from-[#406464]/95 via-[#9BB8B9]/90 to-transparent z-10 pointer-events-none rounded-xl" />
                    </div>
                </div>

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

            <HomePageFooter />

            {handMotionEnabled && (
                <div className="fixed bottom-6 right-10 z-50 w-[400px] bg-white rounded-xl shadow-2xl border border-gray-200">
                    <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200 rounded-t-xl">
                        <button
                            onClick={() => setHandMotionEnabled(false)}
                            className="text-gray-400 hover:text-red-500 text-lg leading-none"
                            aria-label="Close hand motion"
                        >
                            ×
                        </button>
                    </div>
                    <div className="p-4">
                        <HandMotion mapRef={mapRef} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default HomePage;