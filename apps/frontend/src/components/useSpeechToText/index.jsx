import {useState, useRef, useEffect} from 'react'

const commandPhrases = {
    "en-US": [
        "map",
        "contact",
        "games",
        "admin",
        "go home",
        "stop listening",
        "requests",
        "dashboard",
        "logout",
        "help",
    ],
    "es-ES": [
        "mapa",
        "contacto",
        "juegos",
        "administrador",
        "inicio",
        "deja de escuchar",
        "solicitudes",
        "tablero",
        "cerrar sesión",
        "ayuda",
    ],
    "fr-FR": [
        "carte",
        "contactez",
        "jeux",
        "administrateur",
        "accueil",
        "arrête d'écouter",
        "demandes",
        "tableau de bord",
        "déconnexion",
        "aide",
    ],
};
const buildGrammar = (phrases) => {
    const joined = phrases.join(" | ");
    return `#JSGF V1.0; grammar commands; public <command> = ${joined} ;`;
};

const useSpeechToText = (options = {}) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);
    const [language, setLanguage] = useState("en-US"); // Default to English

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            console.error('Web Speech API not supported in this browser.');
            return;
        }

        if (recognitionRef.current) {
            recognitionRef.current.abort(); // kill old one if stuck
        }

        const recognition = new window.webkitSpeechRecognition();
        recognitionRef.current = recognition;

        recognition.continuous = options.continuous ?? false;
        recognition.interimResults = options.interimResults ?? true;
        recognition.lang = language; //TODO test out other languates

        if ("webkitSpeechGrammarList" in window) {
            const grammar = buildGrammar(commandPhrases[language]);
            const speechRecognitionList = new window.webkitSpeechGrammarList();
            speechRecognitionList.addFromString(grammar, 1);
            recognition.grammars = speechRecognitionList;
        }

        recognition.onresult = (event) => {
            let text = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
            }
            setTranscript(text);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
        };

        recognition.onend = () => {
            console.log('Speech ended');
            setIsListening(false);
        };

        try {
            recognition.start();
            setIsListening(true);
            console.log('Started listening');
        } catch (err) {
            console.error('Speech recognition error (start):', err);
        }
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            //recognitionRef.current.onend = null;
            recognitionRef.current.stop();
            // recognitionRef.current = null;
            setTranscript('');
            setIsListening(false);
        }
    };

    return {
        isListening,
        transcript,
        startListening,
        stopListening,
        language,
        setLanguage,
    };
};

export default useSpeechToText;