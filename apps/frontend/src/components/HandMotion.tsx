import React, { useState, useEffect, useRef } from 'react';
import { useSpeech } from "./SpeechContext";

interface HandPosition {
    x: number;
    y: number;
}

interface HandInfo {
    type: string;
    position: HandPosition;
    closed: boolean;
}

interface HandState {
    state: "no_hand" | "open" | "closed";
    position: HandPosition;
    twoHands: boolean;
    hands: HandInfo[];
    zoomGesture: boolean;
    zoomDistance: number;
    zoomDirection?: number;
}

interface HandMotionProps {
    mapRef?: React.RefObject<any>; // map ref from DirectingMap
}

const HandMotion: React.FC<HandMotionProps> = ({ mapRef }) => {
    // Initialize the ref correctly
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { transcript } = useSpeech();
    const [handState, setHandState] = useState<HandState>({
        state: "no_hand",
        position: { x: 0.5, y: 0.5 },
        twoHands: false,
        hands: [],
        zoomGesture: false,
        zoomDistance: 0
    });
    const isMapDraggingRef = useRef(false);
    const lastPositionRef = useRef({ x: 0.5, y: 0.5 });
    const isZoomingRef = useRef(false);
    const lastZoomDistanceRef = useRef(0);
    const zoomSensitivityRef = useRef(0.8); // adjust this value to change zoom sensitivity

    // Move the stream start to useEffect to ensure DOM is ready
    useEffect(() => {
        if (isStreaming && videoRef.current) {
            const streamUrl = `http://localhost:5000/video_feed?${new Date().getTime()}`;
            console.log("Setting video source to:", streamUrl);
            videoRef.current.src = streamUrl;
        }
    }, [isStreaming]);

    // hand state updates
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
                            x: isFinite(data.position.x) ? data.position.x : 0.5,
                            y: isFinite(data.position.y) ? data.position.y : 0.5
                        },
                        // make sure other properties are valid
                        twoHands: !!data.twoHands,
                        hands: Array.isArray(data.hands) ? data.hands : [],
                        zoomGesture: !!data.zoomGesture,
                        zoomDistance: isFinite(data.zoomDistance) ? data.zoomDistance : 0,
                        zoomDirection: typeof data.zoomDirection === 'number' && isFinite(data.zoomDirection)
                            ? data.zoomDirection
                            : 0
                        //zoomDirection: isFinite(data.zoomDirection) ? data.zoomDirection : 0
                    };
                    console.log("data.zoomDirection is: ", data.zoomDirection);
                    setHandState(validData);
                }
            } catch (error) {
                console.error('Error polling hand state:', error);
            }
        };

        const intervalId = setInterval(pollHandState, 100);
        return () => clearInterval(intervalId);
    }, [isStreaming]);

    // Handle map interactions based on hand state
    useEffect(() => {
        if (!mapRef?.current || !isStreaming) return;

        const map = mapRef.current;
        const { state, position, twoHands, zoomGesture, zoomDistance, zoomDirection } = handState;

        // Handle zoom gesture (two closed hands)
        if (twoHands && zoomGesture) {
            // Initialize zoom tracking if not already zooming
            if (!isZoomingRef.current) {
                isZoomingRef.current = true;
                lastZoomDistanceRef.current = zoomDistance;
                console.log("Start zoom gesture");
            } else {
                // Apply zoom based on hand movement
                console.log("zoom directio: ", zoomDirection);
                console.log("zoom distance: ", zoomDistance);
                console.log("zoom dist - last zoom dist ref curr: ", (zoomDistance - lastZoomDistanceRef.current));
                if (zoomDirection && Math.abs(zoomDistance - lastZoomDistanceRef.current) > 0) {
                    try {
                        // Get current zoom level
                        const currentZoom = map.getZoom();

                        // Calculate new zoom based on direction and sensitivity
                        /*const zoomChange = zoomDirection * zoomSensitivityRef.current;
                        const newZoom = currentZoom + zoomChange;*/

                        /*const zoomChange = zoomDirection * zoomSensitivityRef.current;
                        const newZoom = Math.round(currentZoom + zoomChange); // round to integer

                        // Apply the zoom if it's within reasonable bounds
                        if (newZoom >= 1 && newZoom <= 22) {
                            console.log(`Zooming to level: ${newZoom}`);
                            map.setZoom(newZoom);
                        }

                        // Update last zoom distance
                        lastZoomDistanceRef.current = zoomDistance;*/

                        const zoomChange = zoomDirection * zoomSensitivityRef.current;
                        const newZoom = Math.round(currentZoom + zoomChange);
                        if (newZoom !== currentZoom) {
                            map.setZoom(newZoom);
                            lastZoomDistanceRef.current = zoomDistance;
                            console.log(`Zooming from ${currentZoom} to ${newZoom}`);
                        } else {
                            console.log("Zoom skipped due to same zoom level");
                        }

                    } catch (error) {
                        console.error("Error during map zoom:", error);
                    }
                }
            }

            // If we're zooming, don't process dragging
            return;
        } else if (isZoomingRef.current) {
            // End zoom gesture
            isZoomingRef.current = false;
            console.log("End zoom gesture");
        }

        // Handle single hand dragging (when not zooming)
        if (!twoHands) {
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
                // Continue dragging - with more robust handling
                try {
                    const currentX = position.x || 0.5;
                    const currentY = position.y || 0.5;
                    const lastX = lastPositionRef.current.x || 0.5;
                    const lastY = lastPositionRef.current.y || 0.5;

                    // Ensure all values are finite numbers
                    if (!isFinite(currentX) || !isFinite(currentY) ||
                        !isFinite(lastX) || !isFinite(lastY)) {
                        console.log("Skipping map update due to invalid coordinates");
                        return;
                    }

                    // Calculate delta with sensitivity adjustment
                    const deltaX = (currentX - lastX) * 800;
                    const deltaY = (currentY - lastY) * 800;

                    // Apply limits to prevent erratic movements
                    const limitedDeltaX = Math.max(-50, Math.min(50, deltaX));
                    const limitedDeltaY = Math.max(-50, Math.min(50, deltaY));

                    // Only move if delta is significant but not too large
                    if ((Math.abs(limitedDeltaX) > 0.5 || Math.abs(limitedDeltaY) > 0.5) &&
                        map && typeof map.panBy === 'function') {

                        // Apply the movement
                        map.panBy(-limitedDeltaX, -limitedDeltaY);
                    }

                    // Update the last position
                    lastPositionRef.current = { x: currentX, y: currentY };
                } catch (error) {
                    console.error("Error during map panning:", error);
                }
            }
            else if (state === "open" && isMapDraggingRef.current) {
                // Stop dragging
                isMapDraggingRef.current = false;
                console.log("Stop map drag");
            }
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
        isZoomingRef.current = false;
        if (videoRef.current) {
            videoRef.current.src = '';
        }
    };

    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase().trim();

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
                        <div className="font-medium">Gestures:</div>
                        <ul className="list-disc pl-5 mt-1">
                            <li className="mb-1">Close fist to drag map</li>
                            <li>Two closed fists to zoom (move hands apart/together)</li>
                        </ul>

                        <div className="mt-2">
                            <div>Hand state: {handState.state}</div>
                            {handState.twoHands && (
                                <div className={handState.zoomGesture ? "text-green-600 font-bold" : ""}>
                                    {handState.zoomGesture ? "Zooming" : "Two hands detected"}
                                </div>
                            )}
                            {isMapDraggingRef.current && (
                                <div className="text-green-600 font-bold">Dragging Map</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HandMotion;