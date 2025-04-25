import React, { useState, useEffect, useRef } from 'react';
import {useSpeech} from "./SpeechContext";

const HandMotion: React.FC = () => {
    // Initialize the ref correctly
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { transcript } = useSpeech();

    // Move the stream start to useEffect to ensure DOM is ready
    useEffect(() => {
        if (isStreaming && videoRef.current) {
            const streamUrl = `http://localhost:5000/video_feed?${new Date().getTime()}`;
            console.log("Setting video source to:", streamUrl);
            videoRef.current.src = streamUrl;
        }
    }, [isStreaming]);

    const startStream = () => {
        console.log("Start stream clicked");
        console.log("Video ref exists:", videoRef.current !== null);
        setIsStreaming(true);
    };

    const stopStream = () => {
        setIsStreaming(false);
        if (videoRef.current) {
            videoRef.current.src = '';
        }
    };

    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase().trim();
        //console.log("Processing voice command:", normalized);

        if (normalized.includes("start") && normalized.includes("stream")) {
            startStream();
        } else if (normalized.includes("stop") && normalized.includes("stream")) {
            stopStream();
        }
    }, [transcript, stopStream, startStream]);

    return (
        <div className="p-2 w-80">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold">Hand Motion</h2>
                {!isStreaming ? (
                    <button
                        className="px-2 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                        onClick={startStream}
                    >
                        Start Stream
                    </button>
                ) : (
                    <button
                        className="px-2 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                        onClick={stopStream}
                    >
                        Stop Stream
                    </button>
                )}
            </div>

            <div className="border rounded bg-gray-100">
                <img
                    ref={videoRef}
                    className="w-full h-40 object-cover"
                    alt="Video stream"
                    style={{ display: isStreaming ? 'block' : 'none' }}
                />

                {!isStreaming && (
                    <div className="h-40 flex items-center justify-center bg-gray-200 text-sm text-gray-500">
                        Camera off
                    </div>
                )}
            </div>
        </div>

    );
};

export default HandMotion;