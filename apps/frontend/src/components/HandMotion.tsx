import React, { useState, useEffect, useRef } from 'react';
import { useSpeech } from "./SpeechContext";
import { io } from "socket.io-client";

interface HandPosition {
    x: number;
    y: number;
}

interface HandInfo {
    type: string;
    position: HandPosition;
    closed: boolean;
    is_rotation_gesture?: boolean;
    rotation_angle?: number;
    rotation_speed?: number;
}

interface HandState {
    state: "no_hand" | "open" | "closed";
    position: HandPosition;
    twoHands: boolean;
    hands: HandInfo[];
    zoomGesture: boolean;
    zoomDistance: number;
    zoomDirection?: number;
    rotationGesture: boolean;
    rotationAngle: number;
    rotationSpeed: number;
    image?: string; // Base64 encoded image from WebSocket
}

interface HandMotionProps {
    mapRef?: React.RefObject<any>; // map ref from DirectingMap
}

const HandMotion: React.FC<HandMotionProps> = ({ mapRef }) => {
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { transcript } = useSpeech();
    const socketRef = useRef<any>(null);
    const [handState, setHandState] = useState<HandState>({
        state: "no_hand",
        position: { x: 0.5, y: 0.5 },
        twoHands: false,
        hands: [],
        zoomGesture: false,
        zoomDistance: 0,
        rotationGesture: false,
        rotationAngle: 0,
        rotationSpeed: 0
    });
    const isMapDraggingRef = useRef(false);
    const lastPositionRef = useRef({ x: 0.5, y: 0.5 });
    const isZoomingRef = useRef(false);
    const lastZoomDistanceRef = useRef(0);
    const zoomSensitivityRef = useRef(0.8); // adjust this value to change zoom sensitivity
    const [fps, setFps] = useState(0);

    // Setup WebSocket connection
    useEffect(() => {
        if (isStreaming && !socketRef.current) {
            // Connect to our Express server which relays to Flask
            socketRef.current = io('http://localhost:3001');

            socketRef.current.on('connect', () => {
                console.log('WebSocket connected to server');
                socketRef.current.emit('start_tracking');
            });

            socketRef.current.on('hand_state_update', (data: HandState) => {
                console.log('Received hand state update:', data);

                // If we get an image, update the video ref
                if (data.image && videoRef.current) {
                    videoRef.current.src = data.image;
                }

                // Update state with validation
                const validData = {
                    ...data,
                    position: {
                        x: isFinite(data.position.x) ? data.position.x : 0.5,
                        y: isFinite(data.position.y) ? data.position.y : 0.5
                    },
                    twoHands: !!data.twoHands,
                    hands: Array.isArray(data.hands) ? data.hands : [],
                    zoomGesture: !!data.zoomGesture,
                    zoomDistance: isFinite(data.zoomDistance) ? data.zoomDistance : 0,
                    zoomDirection: typeof data.zoomDirection === 'number' && isFinite(data.zoomDirection)
                        ? data.zoomDirection
                        : 0,
                    rotationGesture: !!data.rotationGesture,
                    rotationAngle: isFinite(data.rotationAngle) ? data.rotationAngle : 0,
                    rotationSpeed: isFinite(data.rotationSpeed) ? data.rotationSpeed : 0
                };

                setHandState(validData);
                if (data.fps) setFps(data.fps);
            });

            socketRef.current.on('error', (error: any) => {
                console.error('WebSocket error:', error);
            });

            socketRef.current.on('disconnect', () => {
                console.log('WebSocket disconnected');
            });
        }

        return () => {
            if (socketRef.current) {
                socketRef.current.emit('stop_tracking');
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [isStreaming]);

    // Handles map rotation based on hand state
    useEffect(() => {
        if (!mapRef?.current || !isStreaming) return;

        const map = mapRef.current;
        const { rotationGesture, rotationSpeed } = handState;

        if (rotationGesture) {
            try {
                // Calculate absolute heading based on rotation speed
                const rotationAmount = rotationSpeed * 0.8;

                // Track rotation internally
                const newHeading = ((map._internalHeading || 0) + rotationAmount) % 360;
                map._internalHeading = newHeading;

                // Apply absolute heading
                map.setHeading(newHeading);
                console.log(`Setting absolute heading: ${newHeading}`);
            } catch (error) {
                console.error("Error during map rotation:", error);
            }
        }
    }, [handState.rotationGesture, handState.rotationSpeed, mapRef, isStreaming]);

    // Handles map interactions based on hand state
    useEffect(() => {
        if (!mapRef?.current || !isStreaming) return;

        const map = mapRef.current;
        const { state, position, twoHands, zoomGesture, zoomDistance, zoomDirection } = handState;

        // Handles zoom gesture (two closed hands)
        if (twoHands && zoomGesture) {
            // Initializes zoom tracking if not already zooming
            if (!isZoomingRef.current) {
                isZoomingRef.current = true;
                lastZoomDistanceRef.current = zoomDistance;
                console.log("Start zoom gesture ZOOOOOMMMMMMMMM");
            } else {
                // Applies zoom based on hand movement
                console.log("Zoom direction:", zoomDirection);
                console.log("Zoom distance:", zoomDistance);
                console.log("Zoom dist - last zoom dist:", (zoomDistance - lastZoomDistanceRef.current));

                if (zoomDirection && Math.abs(zoomDistance - lastZoomDistanceRef.current) > 0) {
                    try {
                        // Gets current zoom level
                        const currentZoom = map.getZoom();

                        // Gets the zoom change and applies it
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
            // Ends zoom gesture
            isZoomingRef.current = false;
            console.log("End zoom gesture");
        }

        // Handle single hand dragging (when NOT zooming)
        if (!twoHands) {
            // Valid hand pos
            if (!isFinite(position.x) || !isFinite(position.y)) {
                console.log("No hands in valid position");
                return;
            }

            // Handles map dragging based on hand state
            if (state === "closed" && !isMapDraggingRef.current) {
                // Starts dragging
                isMapDraggingRef.current = true;
                lastPositionRef.current = { ...position };
                console.log("STARTED MAP DRAGGING");
            }
            else if (state === "closed" && isMapDraggingRef.current) {
                // Continues dragging
                try {
                    const currentX = position.x || 0.5;
                    const currentY = position.y || 0.5;
                    const lastX = lastPositionRef.current.x || 0.5;
                    const lastY = lastPositionRef.current.y || 0.5;

                    // Makes sure all values are valid nums
                    if (!isFinite(currentX) || !isFinite(currentY) ||
                        !isFinite(lastX) || !isFinite(lastY)) {
                        console.log("Invalid coords for hand dragging");
                        return;
                    }

                    // Calculates sensitivity adjustment (margin of err ts)
                    const deltaX = (currentX - lastX) * 800;
                    const deltaY = (currentY - lastY) * 800;

                    // Applies limits to prevent weird movements
                    const limitedDeltaX = Math.max(-50, Math.min(50, deltaX));
                    const limitedDeltaY = Math.max(-50, Math.min(50, deltaY));

                    // ONLY move if delta is significant but not too large
                    if ((Math.abs(limitedDeltaX) > 0.5 || Math.abs(limitedDeltaY) > 0.5) &&
                        map && typeof map.panBy === 'function') {

                        // Applies the movement
                        map.panBy(-limitedDeltaX, -limitedDeltaY);
                    }

                    // Updates the last position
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
        setIsStreaming(true);
    };

    const stopStream = () => {
        setIsStreaming(false);
        isMapDraggingRef.current = false;
        isZoomingRef.current = false;
        if (socketRef.current) {
            socketRef.current.emit('stop_tracking');
            socketRef.current.disconnect();
            socketRef.current = null;
        }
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
                            <li>Hold up index and middle fingers to rotate map</li>
                        </ul>

                        <div className="mt-2">
                            <div>Hand state: {handState.state}</div>
                            {handState.twoHands && (
                                <div className={handState.zoomGesture ? "text-green-600 font-bold" : ""}>
                                    {handState.zoomGesture ? "Zooming" : "Two hands detected"}
                                </div>
                            )}
                            {handState.rotationGesture && (
                                <div className="text-blue-600 font-bold">
                                    Rotating ({Math.round(handState.rotationSpeed)})
                                </div>
                            )}
                            {isMapDraggingRef.current && (
                                <div className="text-green-600 font-bold">Dragging Map</div>
                            )}
                            {fps > 0 && (
                                <div className="text-gray-500 text-xs mt-1">FPS: {fps}</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HandMotion;