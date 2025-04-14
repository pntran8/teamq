import React, { useEffect, useRef, useState } from 'react';

declare global {
    interface Window {
        google: any;
        initMap?: () => void; 
    }
}

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 2000; 

const GoogleMap3D: React.FC = () => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null); 
    const animationFrameIdRef = useRef<number | null>(null); 
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [mapInitialized, setMapInitialized] = useState(false);
    const isScriptAdded = useRef(false); 
    const retryCountRef = useRef(0); 

    useEffect(() => {
        if (apiKey) {
            console.log("API key already exists, skipping fetch.");
            return;
        }

        console.log("Attempting to fetch API key...");
        const fetchApiKey = () => {
            fetch('/api/maps/key')
                .then(res => {
                    if (!res.ok) {
                        throw new Error(`HTTP error! status: ${res.status}`);
                    }
                    return res.json();
                })
                .then(data => {
                    if (data.apiKey) {
                        setApiKey(data.apiKey);
                        retryCountRef.current = 0; 
                        console.log("Successfully fetched API key.");
                    } else {
                        console.error('API key not received from backend, even though request succeeded.');
                        if (retryCountRef.current < MAX_RETRIES) {
                           retryCountRef.current++;
                            console.log(`API key not in response, retrying (${retryCountRef.current}/${MAX_RETRIES})...`);
                            setTimeout(fetchApiKey, RETRY_DELAY_MS);
                        } else {
                             console.error('API key fetch failed after max retries.');
                        }
                    }
                })
                .catch(error => {
                    console.warn(`Failed to fetch Google Maps API key: ${error.message}`);
                    if (retryCountRef.current < MAX_RETRIES) {
                        retryCountRef.current++;
                        console.log(`Retrying API key fetch (${retryCountRef.current}/${MAX_RETRIES}) in ${RETRY_DELAY_MS}ms...`);
                        setTimeout(fetchApiKey, RETRY_DELAY_MS);
                    } else {
                        console.error('API key fetch failed after max retries.');
                    }
                });
        };

        fetchApiKey(); 
    }, []); 

    useEffect(() => {
        if (!apiKey) {
            return;
        }

        if (isScriptAdded.current && window.google?.maps && !mapInitialized) {
            console.log("Google Maps script already loaded, attempting re-initialization.");
            initializeMap();
            return;
        }

        if (!isScriptAdded.current && !window.google?.maps) {
            console.log("Loading Google Maps script...");
            window.initMap = () => {
                console.log("Google Maps API loaded via callback, initializing map...");
                isScriptAdded.current = true;
                initializeMap();
            };

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=alpha&libraries=maps3d,marker&callback=initMap`;
            script.async = true;
            script.defer = true;
            script.onerror = () => {
                console.error("Failed to load Google Maps script!");
                if (window.initMap) delete window.initMap;
            };
            document.head.appendChild(script);
        } else if (window.google?.maps && !mapInitialized) {
            console.log("Google Maps script detected, initializing map directly.");
            isScriptAdded.current = true;
            initializeMap();
        }

        return () => {
            if (animationFrameIdRef.current) {
                cancelAnimationFrame(animationFrameIdRef.current);
                animationFrameIdRef.current = null;
                console.log("Map animation stopped on cleanup.");
            }
        };
    }, [apiKey]); 

    const initializeMap = async () => {
         if (!apiKey || mapInitialized || !mapContainerRef.current || !window.google?.maps?.importLibrary) {
             console.warn("Map initialization prerequisites not met.");
             return;
         }

        try {
            console.log("Importing maps3d library...");
            const { Map3DElement, MapMode, Marker3DElement } = await window.google.maps.importLibrary("maps3d");
            console.log("Libraries imported. Creating Map3DElement...");

            if (!mapContainerRef.current) {
                 console.error("Map container ref is not available.");
                 return;
            }
             mapContainerRef.current.innerHTML = '';

            const bwhCoords = { lat: 42.09256367693789, lng: -71.2664913516983 };

            const map3DElement = new Map3DElement({
                center: { ...bwhCoords, altitude: 150 }, 
                range: 110, 
                tilt: 45,
                heading: 0, 
                mode: MapMode.HYBRID,
            });

            mapRef.current = map3DElement;

            const hospitalLogoImg = document.createElement('img');
            hospitalLogoImg.src = "/vite.svg"; 
            hospitalLogoImg.style.width = '80px'; 
            hospitalLogoImg.style.height = 'auto';
            hospitalLogoImg.alt = "Hospital Logo SVG Marker";

            const hospitalMarker = new Marker3DElement({
                position: { ...bwhCoords, altitude: 20 },
                altitudeMode: 'RELATIVE_TO_GROUND',
            });

            const template = document.createElement('template');
            template.content.append(hospitalLogoImg);
            hospitalMarker.append(template);

            map3DElement.append(hospitalMarker);

            mapContainerRef.current.appendChild(map3DElement);
            setMapInitialized(true); 
            console.log("3D Map initialized with custom marker.");

        } catch (error) {
            console.error("Error initializing Google Map 3D:", error);
             setMapInitialized(false);
        }
    };

    useEffect(() => {
        if (!mapInitialized || !mapRef.current) {
            return; 
        }

        const mapInstance = mapRef.current;
        let currentHeading = mapInstance.heading || 0;

        const animate = () => {
            currentHeading += 0.05; 
            mapInstance.heading = currentHeading % 360; 
            animationFrameIdRef.current = requestAnimationFrame(animate);
        };

        animationFrameIdRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameIdRef.current) {
                cancelAnimationFrame(animationFrameIdRef.current);
                animationFrameIdRef.current = null;
                console.log("Map animation stopped.");
            }
        };
    }, [mapInitialized]); 


    return (
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }}>
        </div>
    );
};

export default GoogleMap3D;
