import useSpeechToText from "./useSpeechToText/index.jsx";
import {useState, useEffect} from "react";

import { useNavigate } from "react-router-dom";

const VoiceInput = () => {
    const navigate = useNavigate();
    const { isListening, transcript, startListening, stopListening } = useSpeechToText({ continuous: true });

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes("stop listening")) {
            stopListening();
        } else {
            startListening();
        }

        if (normalized.includes("map")) {
            navigate("/directory");
        } else if (normalized.includes("contact")) {
            navigate("/ContactUs");
        } else if (normalized.includes("kids")) {
            navigate("/ForKids");
        } else if (normalized.includes("go home")) {
            navigate("/");
        }

    }, [transcript, navigate, stopListening]);

    const startStopListening = () => {
        //isListening ? stopListening() : startListening();
        const normalized = transcript.toLowerCase();

        if (normalized.includes("stop listening")) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <div>
            <button onClick={startStopListening}
                    style={{
                        backgroundColor: isListening ? "green" : "gray",
                        color: "white",
                        padding: "10px 20px",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer"
                    }}>
                {isListening ? "Listening..." : "NOT listening"}
            </button>
        </div>
    );
};

export default VoiceInput;