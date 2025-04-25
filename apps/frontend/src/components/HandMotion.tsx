import React, { useState, useEffect, useRef } from 'react';
import { useSpeech } from "./SpeechContext";

interface HandState {
    state: "no_hand" | "open" | "closed";
    position: {
        x: number;
        y: number;
    };
}

interface HandMotionProps {
    mapRef?: React.RefObject<any>; // Map reference from DirectingMap
}

const HandMotion: React.FC<HandMotionProps> = ({ mapRef }) => {
    // Initialize the ref correctly
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { transcript } = useSpeech();
    const [handState, setHandState] = useState<HandState>({
        state: "no_hand",
        position: { x: 0, y: 0 }
    });
    const isMapDraggingRef = useRef(false);
    const lastPositionRef = useRef({ x: 0, y: 0 });
    const handStateStableRef = useRef<HandState>({
        state: "no_hand",
        position: { x: 0, y: 0 }
    });

    // Move the stream start to useEffect to ensure DOM is ready
    useEffect(() => {
        if (isStreaming && videoRef.current) {
            const streamUrl = `http://localhost:5000/video_feed?${new Date().getTime()}`;
            console.log("Setting video source to:", streamUrl);
            videoRef.current.src = streamUrl;
        }
    }, [isStreaming]);

    // Poll for hand state updates
    useEffect(() => {
        if (!isStreaming) return;

        const pollHandState = async () => {
            try {
                const response = await fetch('/api/handmotion/state');
                if (response.ok) {
                    const data = await response.json() as HandState;
                    // Validate position data before updating state
                    const validData = {
                        ...data,
                        position: {
                            x: isFinite(data.position.x) ? data.position.x : 0,
                            y: isFinite(data.position.y) ? data.position.y : 0
                        }
                    };
                    setHandState(validData);
                    handStateStableRef.current = validData;
                }
            } catch (error) {
                console.error('Error polling hand state:', error);
            }
        };

        // Poll every 100ms
        const intervalId = setInterval(pollHandState, 100);
        return () => clearInterval(intervalId);
    }, [isStreaming]);

    // Handle map interactions based on hand state
    useEffect(() => {
        if (!mapRef?.current || !isStreaming) return;

        const map = mapRef.current;
        const { state, position } = handState;

        // Validate position coordinates
        if (!isFinite(position.x) || !isFinite(position.y)) {
            console.log("Invalid hand position coordinates detected, skipping map update");
            return;
        }

        // Handle map dragging based on hand state
        if (state === "closed" && !isMapDraggingRef.current) {
            // Start dragging
            isMapDraggingRef.current = true;
            lastPositionRef.current = { ...position };
            console.log("Start map drag");
        }
        else if (state === "closed" && isMapDraggingRef.current) {
            // Continue dragging - calculate movement delta
            const deltaX = (position.x - lastPositionRef.current.x) * 1000; // Scale for better sensitivity
            const deltaY = (position.y - lastPositionRef.current.y) * 1000;

            // Move the map based on position difference - with validation
            if (isFinite(deltaX) && isFinite(deltaY) &&
                (Math.abs(deltaX) > 0.01 || Math.abs(deltaY) > 0.01)) {
                try {
                    // Additional safeguard to prevent invalid coordinates
                    if (Math.abs(deltaX) < 1000 && Math.abs(deltaY) < 1000) {
                        map.panBy(-deltaX, -deltaY); // Reverse for natural feel
                    } else {
                        console.log("Skipping large movement", deltaX, deltaY);
                    }
                } catch (error) {
                    console.error("Error panning map:", error);
                }
                lastPositionRef.current = { ...position };
            }
        }
        else if (state === "open" && isMapDraggingRef.current) {
            // Stop dragging
            isMapDraggingRef.current = false;
            console.log("Stop map drag");
        }
    }, [handState, mapRef, isStreaming]);

    const startStream = () => {
        console.log("Start stream clicked");
        console.log("Video ref exists:", videoRef.current !== null);
        setIsStreaming(true);
    };

    const stopStream = () => {
        setIsStreaming(false);
        isMapDraggingRef.current = false;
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
    }, [transcript]);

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

                {isStreaming && (
                    <div className="p-2 text-xs bg-white bg-opacity-70">
                        <div>Status: {handState.state}</div>
                        <div>Position: X={handState.position.x.toFixed(2)}, Y={handState.position.y.toFixed(2)}</div>
                        {isMapDraggingRef.current && <div className="text-green-600 font-bold">Dragging Map</div>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HandMotion;