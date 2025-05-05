import {useEffect, useRef, useState, useCallback} from "react";
import { useNavigate } from "react-router-dom";
import { useSpeech } from "./SpeechContext";
import useSpeechToText from "./useSpeechToText";
import {Mic, MicOff} from "lucide-react";
import { Button } from "./ui/Button.tsx";

function stripHtml(html: string): string {
    return html.replace(/<[^>]+>/g, '');
}
const VoiceInput = ({ textcolor }: { textcolor?: string }) => {
    const navigate = useNavigate();
    const { isListening, transcript, startListening, stopListening } = useSpeech();

    const transcriptRef = useRef<HTMLDivElement>(null);
    const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes('scroll up')) {
            window.scrollBy({ top: -200, behavior: 'smooth' }); // Scroll up by 100 pixels
        }

        if (normalized.includes('scroll down')) {
            window.scrollBy({ top: 200, behavior: 'smooth' }); // Scroll down by 100 pixels
        }
    }, [transcript]);

    useEffect(() => {
        if (sessionStorage.getItem('voiceConsent') !== 'true') return;

        if (shouldAutoScroll && transcriptRef.current) {
            transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
        }
        const normalized = transcript.toLowerCase();

        if (
            normalized.includes('main map') ||
            normalized.includes('directory') ||
            normalized.includes('directories')
        )
            navigate('/directory');
        else if (normalized.includes('contact')) navigate('/ContactUs');
        else if (normalized.includes('games') || normalized.includes('kids')) navigate('/ForKids');
        else if (normalized.includes('home')) navigate('/');
        else if (
            normalized.includes('dashboard') ||
            normalized.includes('request') ||
            normalized.includes('requests')
        )
            navigate('/dashboard');
        else if (normalized.includes('admin')) navigate('/AdminPage');
        else if (normalized.includes('about')) navigate('/about');
        else if (normalized.includes('credit')) navigate('/credit');

        // Stop listening if "stop listening" is said
        if (normalized.includes('stop listening')) {
            console.log('SHOULD STOP?????');
            stopListening();
        }

        if (
            normalized.includes('refresh') ||
            normalized.includes('reload') ||
            normalized.includes('destruct')
        ) {
            window.location.reload();
        }
    }, [transcript, isListening, stopListening, navigate, shouldAutoScroll]);

    const handleScroll = () => {
        const el = transcriptRef.current;
        if (!el) return;

        const isAtBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 10;
        setShouldAutoScroll(isAtBottom);
    };

    const startStopListening = () => {
        if (isListening) {
            console.log("toggle SHOULD BE TRUE BUT IT'S : ", isListening);
            stopListening();
        } else {
            console.log("toggle SHOULD BE FALSE BUT IT'S : ", isListening);
            startListening();
        }
    };

    return (
        <div className="flex items-center -space-x-3">
            <div
                ref={transcriptRef}
                onScroll={handleScroll}
                className="voice-transcript-scroll flex flex-col w-24 leading-tight fixed top-[2%] right-[33%] z-50 shadow-md rounded-xs px-5 py-3 h-13 relative overflow-y-auto outline-1 outline-white"
            >
                <span className={`text-xs text-amber-50 break-words text-${textcolor}`}>{transcript}</span>
            </div>
            <Button
                onClick={startStopListening}
                variant="ghost"
                size="icon"
                /*style={{
                    backgroundColor: isListening ? "green" : "gray",
                    color: "white",
                    padding: "10px 20px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }}*/
                className="rounded-full bg-black transition hover:bg-neutral-800 duration-150 mr-2"
            >
                {isListening ? (
                    <Mic className="w-5 h-5 text-green-500" />
                ) : (
                    <MicOff className="w-5 h-5 text-gray-400" />
                )}
            </Button>
        </div>
    );
};

export default VoiceInput;