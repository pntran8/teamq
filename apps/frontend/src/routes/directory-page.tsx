import React, { useState, useEffect, useCallback } from 'react';
import DirectoryBanner from '../components/directory-banner';
import DirectingMap from "../components/DirectingMap.tsx";
import AddressInputBox from "../components/AddressInputBox.tsx";
import { useJsApiLoader } from '@react-google-maps/api';

// destination coordinates
// im setting it to WPI for now - An
// dest N W
const destination = { lat: 42.2741, lng: -71.8080 };

const libraries: ("marker" | "places")[] = ['marker', 'places'];

interface MapContainerProps {
    apiKey: string;
    originAddress: string | null;
    destination: google.maps.LatLngLiteral;
    handleAddressSubmit: (address: string) => void;
}

const MapContainer: React.FC<MapContainerProps> = ({
                                                       apiKey,
                                                       originAddress,
                                                       destination,
                                                       handleAddressSubmit
                                                   }) => {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: apiKey,
        libraries: libraries
    });

    if (loadError) {
        console.error("Error loading Google Maps script with fetched key:", loadError);
        return (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <strong className="font-bold">Error: </strong>
                <span>Failed to load Google Maps. Please check your internet connection and try again.</span>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded">
                Loading Google Maps...
            </div>
        );
    }

    return (
        <>
            <div>
                <AddressInputBox onSubmit={handleAddressSubmit} isLoaded={isLoaded} />
            </div>
            <div className="h-[calc(100vh-200px)] w-full p-5">
                <DirectingMap origin={originAddress} destination={destination} isLoaded={isLoaded} />
            </div>
        </>
    );
};

const DirectoryPage = () => {
    const [originAddress, setOriginAddress] = useState<string | null>(null);
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [loadingState, setLoadingState] = useState<'idle' | 'fetching' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        const cachedData = localStorage.getItem('mapsApiKeyData');

        if (cachedData) {
            try {
                const { key, timestamp } = JSON.parse(cachedData);
                const oneHour = 60 * 60 * 1000;

                if (key && Date.now() - timestamp < oneHour) {
                    setApiKey(key);
                    setLoadingState('idle');
                    return;
                }
            } catch (e) {
                console.error("Error parsing cached API key:", e);
                setErrorMessage("Error reading cached map configuration. Fetching new configuration...");
            }
        }
        setLoadingState('fetching');
        fetch('/api/maps/key')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`Server returned status ${res.status}. Please try again later.`);
                }
                return res.json();
            })
            .then(data => {
                if (data.apiKey) {
                    setApiKey(data.apiKey);
                    setLoadingState('idle');
                    setErrorMessage(null);
                    localStorage.setItem('mapsApiKeyData', JSON.stringify({
                        key: data.apiKey,
                        timestamp: Date.now()
                    }));
                } else {
                    throw new Error('Invalid response from server: API key not found');
                }
            })
            .catch(error => {
                console.error("Error fetching Google Maps API key:", error);
                setLoadingState('error');
                setErrorMessage(error.message || "Failed to fetch map configuration. Please try again later.");
            });
    }, []);

    const handleAddressSubmit = useCallback((address: string) => {
        if (address !== originAddress) {
            setOriginAddress(address);
        }
    }, [originAddress]);

    let content;
    if (loadingState === 'fetching') {
        content = (
            <div className="p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded">
                {errorMessage || "Fetching map configuration..."}
            </div>
        );
    } else if (loadingState === 'error') {
        content = (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <strong className="font-bold">Error: </strong>
                <span>{errorMessage || "Failed to load map configuration. Please check backend logs."}</span>
            </div>
        );
    } else if (!apiKey) {
        content = (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <strong className="font-bold">Error: </strong>
                <span>Map API Key not available. Please contact support if this issue persists.</span>
            </div>
        );
    } else {
        content = <MapContainer
            apiKey={apiKey}
            originAddress={originAddress}
            destination={destination}
            handleAddressSubmit={handleAddressSubmit}
        />;
    }

    return (
        <div>
            <DirectoryBanner/>
            <div className="flex-col justify-center items-center min-h-screen bg-[#98aad2]">
                {content}
            </div>
        </div>
    );
}

export default DirectoryPage;