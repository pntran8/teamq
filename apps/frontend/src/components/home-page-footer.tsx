import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import "@fontsource/istok-web";
import VoiceTutorialDialog from "../components/VoiceTutorialDialog.tsx"
import {useSpeech} from "./SpeechContext";
/*
interface HomePageFooterProps{
    setOpen: (open: boolean) => void;
}*/

const HomePageFooter:React.FC/*</!*HomePageFooterProps*!/> */= (/*{setOpen}*/) => {
    const [tutorialOpen, setTutorialOpen] = useState(false);
    const { transcript } = useSpeech();

    useEffect(() => {
        const normalized = transcript.toLowerCase();
        if (normalized.includes("open tutorial")) {
            setTutorialOpen(true);
        } else if (normalized.includes("close tutorial")) {
            setTutorialOpen(false);
        }
    }, [transcript]);
    return (
        <>
            <VoiceTutorialDialog
                tutorialOpen={tutorialOpen}
                handleCloseTutorial={() => setTutorialOpen(false)}
            />
            <div className="bottom-0 bg-[#6D9396] h-14 text-white font-istok-web flex items-center justify-between px-6 text-sm font-normal">
                <h4 className="font-[530]">© 2025 Brigham and Women's Hospital</h4>
                <div className="flex items-center justify-end gap-4">
                    <button
                        type="button"
                        className="hover:underline text-[#111550] font-semibold"
                        onClick={() => setTutorialOpen(true)}
                    >
                        Tutorial
                    </button>
                    <Link to="/credit" className="hover:underline">
                        Credit
                    </Link>
                    <Link to="/about" className="hover:underline">
                        About Us
                    </Link>
                </div>
            </div>
        </>
    );
};

export default HomePageFooter;