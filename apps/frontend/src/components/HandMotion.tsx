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
    rotationGesture: boolean;
    rotationAngle: number;
    rotationSpeed: number;
}

interface HandMotionProps {
    mapRef?: React.RefObject<any>; // map ref from DirectingMap
    scrollableRef?: React.RefObject<any>;
}

const HandMotion: React.FC<HandMotionProps> = ({ mapRef, scrollableRef }) => {
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { transcript } = useSpeech();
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
    const [rotation, setRotation] = useState(0);
    const scrollSpeedMultiplier = useRef(1/800); //scroll speed
    const isPageScrollingRef = useRef(false);

    useEffect(() => {
        if (isStreaming && videoRef.current) {
            const streamUrl = `http://localhost:5000/video_feed?${new Date().getTime()}`;
            console.log("Setting video source to:", streamUrl);
            videoRef.current.src = streamUrl;
        }
    }, [isStreaming]);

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
                setRotation(newHeading);

                // Apply absolute heading
                map.setHeading(rotation);
                console.log(`Setting absolute heading: ${rotation}`);
            } catch (error) {
                console.error("Error during map rotation:", error);
            }
        }
    }, [handState.rotationGesture, handState.rotationSpeed, mapRef, isStreaming]);

    // Handle page scrolling
    useEffect(() => {
        if (!isStreaming) return;

        const scrollContainer = scrollableRef?.current || window;
        const { state, position } = handState;

        if (state === "closed" && !isMapDraggingRef.current) {
            if (!isPageScrollingRef.current) {
                isPageScrollingRef.current = true;
                lastPositionRef.current = { ...position };
            } else {
                const deltaX = (position.x - lastPositionRef.current.x) * scrollSpeedMultiplier.current;
                const deltaY = (position.y - lastPositionRef.current.y) * scrollSpeedMultiplier.current;

                if (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
                    if (scrollableRef?.current) {
                        scrollableRef.current.scrollBy({
                            left: -deltaX,
                            top: -deltaY,
                            behavior: 'auto'
                        });
                    } else {
                        window.scrollBy({
                            left: -deltaX,
                            top: -deltaY,
                            behavior: 'auto'
                        });
                    }
                    lastPositionRef.current = { ...position };
                }
            }
        } else {
            isPageScrollingRef.current = false;
        }
    }, [handState, scrollableRef, isStreaming]);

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

    // handles map interactions based on hand state
    useEffect(() => {
        if (!mapRef?.current || !isStreaming) return;

        const map = mapRef.current;
        const { state, position, twoHands, zoomGesture, zoomDistance, zoomDirection } = handState;

        // handles zoom gesture (two closed hands)
        if (twoHands && zoomGesture) {
            // initializes zoom tracking if not already zooming
            if (!isZoomingRef.current) {
                isZoomingRef.current = true;
                lastZoomDistanceRef.current = zoomDistance;
                console.log("start zoom gesture ZOOOOOMMMMMMMMM");
            } else {
                // applies zoom based on hand movement
                console.log("zoom directio: ", zoomDirection);
                console.log("zoom distance: ", zoomDistance);
                console.log("zoom dist - last zoom dist ref curr: ", (zoomDistance - lastZoomDistanceRef.current));
                if (zoomDirection && Math.abs(zoomDistance - lastZoomDistanceRef.current) > 0) {
                    try {
                        // gets current zoom level
                        const currentZoom = map.getZoom();

                        // gets the zoom change (zoom sensitivity scaled by the zoom direction) (so zoom in vs out but to what degree of zoom)
                        // applies that to make a new zoom
                        // since this is a useeffect it's does it every time your hands change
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

            // if we're zooming, don't process dragging
            return;
        } else if (isZoomingRef.current) {
            // ends zoom gesture
            isZoomingRef.current = false;
            console.log("End zoom gesture");
        }

        // handle single hand dragging (when NOT zooming)
        if (!twoHands) {
            // valid hand pos
            if (!isFinite(position.x) || !isFinite(position.y)) {
                console.log("Nooooo hands not in valid position :((((");
                return;
            }

            // handles map dragging based on hand state
            if (state === "closed" && !isMapDraggingRef.current) {
                // starts dragging
                isMapDraggingRef.current = true;
                lastPositionRef.current = { ...position };
                console.log("========STARTED MAP DRAGGING");
            }
            else if (state === "closed" && isMapDraggingRef.current) {
                // continues dragging
                try {
                    const currentX = position.x || 0.5;
                    const currentY = position.y || 0.5;
                    const lastX = lastPositionRef.current.x || 0.5;
                    const lastY = lastPositionRef.current.y || 0.5;

                    // makes sure all values are valid nums
                    if (!isFinite(currentX) || !isFinite(currentY) ||
                        !isFinite(lastX) || !isFinite(lastY)) {
                        console.log("invalid coords for hand zooming");
                        return;
                    }

                    // calculates sensitivity adjustment (margin of err ts)
                    const deltaX = (currentX - lastX) * 800;
                    const deltaY = (currentY - lastY) * 800;

                    // applies limits to prevent weird movements
                    const limitedDeltaX = Math.max(-50, Math.min(50, deltaX));
                    const limitedDeltaY = Math.max(-50, Math.min(50, deltaY));

                    // ONLY move if delta is significant but not too large
                    if ((Math.abs(limitedDeltaX) > 0.5 || Math.abs(limitedDeltaY) > 0.5) &&
                        map && typeof map.panBy === 'function') {

                        // applies the movement
                        map.panBy(-limitedDeltaX, -limitedDeltaY);
                    }

                    // updates the last position
                    lastPositionRef.current = { x: currentX, y: currentY };
                } catch (error) {
                    console.error("Error during map panning:", error);
                }
            }
            else if (state === "open" && isMapDraggingRef.current) {
                // stop dragging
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

                {/*{isStreaming && (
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
                            {isMapDraggingRef.current && (
                                <div className="text-green-600 font-bold">Dragging Map</div>
                            )}
                        </div>
                    </div>
                )}*/}
            </div>
        </div>
    );
};

export default HandMotion;