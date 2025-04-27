import {useState, useRef, useEffect} from 'react'

const commandPhrases = [
    "map",
    "contact",
    "games",
    "admin",
    "go home",
    "stop listening",
    "requests",
    "dashboard",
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
        recognition.lang = options.lang || 'en-US'; //TODO test out other languates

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

    /*useEffect(() => {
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

        recognition.onopen = () => {
            setIsListening(true);
        }

        return () => {
            recognition.stop();
        };
    }, [options]);*/

    /*const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };*/

    const stopListening = () => {
        if (recognitionRef.current) {
            //recognitionRef.current.onend = null;
            recognitionRef.current.stop();
           // recognitionRef.current = null;
            setTranscript('');
            setIsListening(false);
        }
    };

    /*const startListening = () => {
        try {
            recognitionRef.current.start();
            setIsListening(true);
            console.log("Started listening");
        } catch (err) {
            console.error("Speech recognition error (start):", err);
        }
    };*/

    return {
        isListening,
        transcript,
        startListening,
        stopListening,
    };
};

export default useSpeechToText;