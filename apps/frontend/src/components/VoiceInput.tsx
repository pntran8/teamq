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
    const { isListening, transcript, startListening, stopListening, language } = useSpeech();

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
            normalized.includes('directories') ||
            normalized.includes('mapa') || // Spanish for "map"
            normalized.includes('carte') // French for "directory"
        ) {
            navigate('/directory');
        } else if (
            normalized.includes('contact') ||
            normalized.includes('contacto') || // Spanish for "contact"
            normalized.includes('contactez') // French for "contact"
        ) {
            navigate('/ContactUs');
        } else if (
            normalized.includes('games') ||
            normalized.includes('kids') ||
            normalized.includes('juegos') || // Spanish for "games"
            normalized.includes('niños') || // Spanish for "kids"
            normalized.includes('jeux') || // French for "games"
            normalized.includes('enfant') // French for "kids"
        ) {
            navigate('/ForKids');
        } else if (
            normalized.includes('home') ||
            normalized.includes('inicio') || // Spanish for "home"
            normalized.includes('accueil') // French for "home"
        ) {
            navigate('/');
        } else if (
            normalized.includes('dashboard') ||
            normalized.includes('request') ||
            normalized.includes('requests') ||
            normalized.includes('tablero') || // Spanish for "dashboard"
            normalized.includes('solicitud') || // Spanish for "request"
            normalized.includes('solicitudes') || // Spanish for "requests"
            normalized.includes('tableau de bord') || // French for "dashboard"
            normalized.includes('demande') || // French for "request"
            normalized.includes('demandes') // French for "requests"
        ) {
            navigate('/dashboard');
        } else if (
            normalized.includes('admin') ||
            normalized.includes('administrador') || // Spanish for "admin"
            normalized.includes('administrateur') // French for "admin"
        ) {
            navigate('/AdminPage');
        } else if (
            normalized.includes('about') ||
            normalized.includes('acerca de') || // Spanish for "about"
            normalized.includes('à propos') || // French for "about"
            normalized.includes('l\'amitié')
        ) {
            navigate('/about');
        } else if (
            normalized.includes('credit') ||
            normalized.includes('crédito') || // Spanish for "credit"
            normalized.includes('crédit') // French for "credit"
        ) {
            navigate('/credit');
        }

        // Stop listening if "stop listening" is said
        if (
            normalized.includes('stop listening') ||
            normalized.includes('deja de escuchar') || // Spanish for "stop listening"
            normalized.includes('arrête d\'écouter') // French for "stop listening"
        ) {
            console.log('SHOULD STOP?????');
            stopListening();
        }

        if (
            normalized.includes('refresh') ||
            normalized.includes('reload') ||
            normalized.includes('destruct') ||
            normalized.includes('actualizar') || // Spanish for "refresh"
            normalized.includes('recargar') || // Spanish for "reload"
            normalized.includes('recharger') || // French for "reload"
            normalized.includes('rafraîchir') || // French for "refresh"
            normalized.includes('détruire') // French for "destruct"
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
                <p>{language}</p>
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