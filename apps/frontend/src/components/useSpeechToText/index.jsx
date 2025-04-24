import {useState, useRef, useEffect} from 'react'

const commandPhrases = [
    "go to map",
    "go to contact",
    "go to for kids",
    "go home",
    "stop listening",
    "show requests",
    "logout",
    "help"
];

const buildGrammar = (phrases) => {
    const joined = phrases.join(" | ");
    return `#JSGF V1.0; grammar commands; public <command> = ${joined} ;`;
};

const useSpeechToText = (options = {}) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);

    useEffect(() => {
        if (!('webkitSpeechRecognition' in window)) {
            console.error('Web Speech API not supported in this browser.');
            return;
        }

        recognitionRef.current = new window.webkitSpeechRecognition();
        const recognition = recognitionRef.current;

        recognition.interimResults = options.interimResults ?? true;
        recognition.lang = options.lang || 'en-US';
        recognition.continuous = options.continuous ?? false;

        // Add grammar support
        if ('webkitSpeechGrammarList' in window) {
            const grammar = buildGrammar(commandPhrases);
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
            setIsListening(false);
        };

        return () => {
            recognition.stop();
        };
    }, [options]);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };

    return {
        isListening,
        transcript,
        startListening,
        stopListening,
    };
};

export default useSpeechToText;