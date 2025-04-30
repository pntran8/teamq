import React, { useRef, useState, useEffect } from 'react';

// URL of your AWS Lambda HandMotion endpoint
const HANDMOTION_URL = 'https://<your-lambda-url>/';

// Types for hand tracking data
type HandPosition = { x: number; y: number };
type HandInfo = {
    type: string;
    position: HandPosition;
    closed: boolean;
    raisedFingers: string[];              // server must provide this array
    fingertips: Record<string, HandPosition>;  // server must provide fingertip coords
};
type HandState = {
    state: 'no_hand' | 'open' | 'closed';
    position: HandPosition;
    twoHands: boolean;
    hands: HandInfo[];
    zoomGesture: boolean;
    zoomDistance: number;
};

interface HandMotionProps {
    mapRef?: React.RefObject<any>;  // optional map for panning/zoom/rotate
}

const HandMotion: React.FC<HandMotionProps> = ({ mapRef }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Hand state from server
    const [handState, setHandState] = useState<HandState>({
        state: 'no_hand',
        position: { x: 0.5, y: 0.5 },
        twoHands: false,
        hands: [],
        zoomGesture: false,
        zoomDistance: 0
    });

    // Zoom direction (1, -1, or 0)
    const lastZoomRef = useRef<number>(0);
    const [zoomDir, setZoomDir] = useState<number>(0);

    // Rotation tracking
    const isRotatingRef = useRef(false);
    const lastRotateAngleRef = useRef<number>(0);

    // 1) Initialize webcam
    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                if (videoRef.current) videoRef.current.srcObject = stream;
            })
            .catch(err => console.error('Camera error:', err));
    }, []);

    // 2) Poll Lambda every 100ms
    useEffect(() => {
        const timer = setInterval(async () => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas) return;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            const base64 = dataUrl.split(',')[1];
            try {
                const res = await fetch(HANDMOTION_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: base64
                });
                if (res.ok) {
                    const data = await res.json() as HandState;
                    setHandState(data);
                } else {
                    console.warn('HandMotion error status:', res.status);
                }
            } catch (e) {
                console.error('Fetch hand state failed:', e);
            }
        }, 100);
        return () => clearInterval(timer);
    }, []);

    // 3) Compute zoom direction
    useEffect(() => {
        const delta = handState.zoomDistance - lastZoomRef.current;
        const threshold = 0.02;
        const dir = Math.abs(delta) > threshold ? (delta > 0 ? 1 : -1) : 0;
        setZoomDir(dir);
        lastZoomRef.current = handState.zoomDistance;

        // apply to map if provided
        if (mapRef?.current && dir !== 0) {
            try {
                const currentZoom = mapRef.current.getZoom();
                mapRef.current.setZoom(currentZoom + dir * 0.1);
            } catch {}
        }
    }, [handState.zoomDistance, mapRef]);

    // 4) Compute rotate gesture when index+middle finger raised
    useEffect(() => {
        // only single hand
        if (handState.hands.length === 1) {
            const hand = handState.hands[0];
            const rf = hand.raisedFingers;
            // require exactly index+middle
            if (rf.includes('Index') && rf.includes('Middle') && rf.length === 2) {
                const p1 = hand.fingertips['Index'];
                const p2 = hand.fingertips['Middle'];
                const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

                if (!isRotatingRef.current) {
                    isRotatingRef.current = true;
                    lastRotateAngleRef.current = angle;
                } else {
                    const delta = angle - lastRotateAngleRef.current;
                    lastRotateAngleRef.current = angle;

                    // apply rotation in degrees to map or camera
                    if (mapRef?.current) {
                        const currentBearing = mapRef.current.getBearing();
                        mapRef.current.setBearing(currentBearing + (delta * 180) / Math.PI);
                    }
                }
            } else {
                isRotatingRef.current = false;
            }
        }
    }, [handState.hands, mapRef]);

    return (
        <div className="p-4 border rounded-lg shadow-md max-w-sm mx-auto">
            <h3 className="text-lg font-semibold mb-2">Hand Motion Tracker</h3>

            <video ref={videoRef} autoPlay playsInline muted style={{ display: 'none' }} />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            <div className="space-y-1 text-sm">
                <div>State: <strong>{handState.state}</strong></div>
                {handState.twoHands && (
                    <div>Gesture: <strong>{handState.zoomGesture ? 'Zooming' : 'Two Hands'}</strong></div>
                )}
                {zoomDir === 1 && <div className="text-green-600">Zoom In ↗️</div>}
                {zoomDir === -1 && <div className="text-red-600">Zoom Out ↘️</div>}
                {handState.hands.length === 1 && handState.hands[0].raisedFingers.includes('Index') && handState.hands[0].raisedFingers.includes('Middle') && (
                    <div className="text-blue-600">Rotating ↻</div>
                )}
            </div>
        </div>
    );
};

export default HandMotion;
