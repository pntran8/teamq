import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import { useAuth0 } from "@auth0/auth0-react";
import '@fontsource/pt-serif';
import '@fontsource/istok-web';
import GoogleMap3D from '../components/GoogleMap3D';
import { UserID } from '../components/UserID';
import Disclaimer from "../components/Disclaimer";
import { useSpeech } from "../components/SpeechContext";

const speakText = (
    text: string,
    onEndCallback?: () => void,
    interrupt: boolean = true
) => {
    if (!('speechSynthesis' in window) || !text) return;

    if (interrupt) {
        window.speechSynthesis.cancel();
    }

    const plainText = text.replace(/<[^>]+>/g, '');
    const utterance = new SpeechSynthesisUtterance(plainText);

    utterance.onend = () => {
        onEndCallback?.();
    };

    utterance.onerror = (e) => {
        console.error('Speech synthesis error:', e);
    };

    window.speechSynthesis.speak(utterance);
};

const HomePage = () => {
    const { isAuthenticated, user, isLoading } = useAuth0();
    const navigate = useNavigate();
    const userID = UserID();
    const { transcript, startListening, stopListening, isListening, resetTranscript } = useSpeech();
    const [disclaimerOpen, setDisclaimerOpen] = useState(false);
    const [ttsPromptOpen, setTtsPromptOpen] = useState(false);
    const [showRepeatHint, setShowRepeatHint] = useState(false);
    const [inRepeatMode, setInRepeatMode] = useState(false);

    const homepageSpeech =
        "Welcome to the Brigham and Women's Hospital Home Page. " +
        "At the top right, you can find the microphone button to control the site with your voice, and the login button to sign in. " +
        "Lost? Click the View Directories button to browse departments. " +
        "You can also explore the options in the top navigation bar: Directory, Contact Us, For Kids, Requests, or Admin Page. " +
        "At the bottom of the page, you'll find links to About Us, a Tutorial, and Credits.";

    useEffect(() => {
        const closeDisclaimer = sessionStorage.getItem('disclaimerClosed');
        if (!closeDisclaimer) {
            setDisclaimerOpen(true);
        }
    }, []);

    const closeDisclaimerHandler = () => {
        sessionStorage.setItem('disclaimerClosed', 'true');
        setDisclaimerOpen(false);

        // starts reading the homepage automatically
        speakText(homepageSpeech, () => {
            setShowRepeatHint(true);
            setInRepeatMode(true);
            setSuppressNavigation(true);
            startListening(); // enable voice input for "repeat"
        });
    };

    useEffect(() => {
        if (!isListening || !transcript || !inRepeatMode) return;

        const normalized = transcript.trim().toLowerCase();
        if (normalized.includes("repeat")) {
            stopListening();
            resetTranscript();
            setShowRepeatHint(false);
            speakText(homepageSpeech, () => {
                setShowRepeatHint(true);
                startListening();
            });
        }
    }, [transcript, isListening, inRepeatMode]);

    useEffect(() => {
        if (!showRepeatHint) return;

        const timer = setTimeout(() => {
            setShowRepeatHint(false);
        }, 10000); // 10 seconds

        return () => clearTimeout(timer);
    }, [showRepeatHint]);

    const handleGotoDirectory = () => navigate('/directory');

    return (
        <div className="min-h-screen font-pt-serif animated-bg flex flex-col overflow-hidden">
            <HomePageHeader />

            <div className="relative flex-grow overflow-hidden rounded-2xl shadow-lg mt-0 mx-10 mb-10 z-10">
                <div className="absolute inset-0 z-0">
                    <div className="relative w-full h-full rounded-xl overflow-hidden">
                        <GoogleMap3D />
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

            {ttsPromptOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="bg-[#dfe8e6] text-gray-800 rounded-xl px-6 py-6 shadow-md w-[90%] max-w-md mx-4">
                        <h2 className="text-2xl font-bold text-center mb-3">-- Enable Text-to-Speech --</h2>
                        <p className="text-center mb-6">Would you like the homepage content to be read aloud?</p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <button
                                className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2 rounded transition"
                                onClick={() => {
                                    setTtsPromptOpen(false);
                                    speakText(homepageSpeech, () => {
                                        setShowRepeatHint(true);
                                        startListening();
                                    });
                                }}
                            >
                                Yes
                            </button>
                            <button
                                className="bg-gray-400 hover:bg-gray-500 text-white font-medium px-5 py-2 rounded transition"
                                onClick={() => setTtsPromptOpen(false)}
                            >
                                No
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showRepeatHint && (
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-[#f2f8f6] text-gray-900 px-6 py-3 rounded-full shadow-lg border border-gray-300 z-50">
                    Say "repeat" to hear the homepage again.
                </div>
            )}

            <HomePageFooter />
        </div>
    );
};

export default HomePage;