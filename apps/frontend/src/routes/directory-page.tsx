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
        return <div>Error loading maps script. Please check API key and console.</div>;
    }

    if (!isLoaded) {
        return <div>Loading Map Script...</div>;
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
            }
        }
        setLoadingState('fetching');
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
                    setLoadingState('idle');
                    localStorage.setItem('mapsApiKeyData', JSON.stringify({
                        key: data.apiKey,
                        timestamp: Date.now()
                    }));
                } else {
                    throw new Error('API key not found in response');
                }
            })
            .catch(error => {
                console.error("Error fetching Google Maps API key:", error);
                setLoadingState('error');
            });
    }, []);

    const handleAddressSubmit = useCallback((address: string) => {
        if (address !== originAddress) {
            setOriginAddress(address);
        }
    }, [originAddress]);

    let content;
    if (loadingState === 'fetching') {
        content = <div>Fetching Map Configuration...</div>;
    } else if (loadingState === 'error') {
        content = <div>Error fetching map configuration. Please check backend logs.</div>;
    } else if (!apiKey) {
        content = <div>Map API Key not available.</div>;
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