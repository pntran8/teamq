import React, {useState} from 'react';
import DirectingMap from "../components/DirectingMap.tsx";
import AddressInputBox from "../components/AddressInputBox.tsx";
import { useJsApiLoader } from '@react-google-maps/api';

const libraries: ("marker" | "places")[] = ['marker', 'places'];

interface MapContainerProps {
    apiKey: string;
    originAddress: string | null;
    finalDestination: google.maps.LatLngLiteral;
    parkingLotCoords: google.maps.LatLngLiteral;
    handleAddressSubmit: (address: string) => void;
}

const GoogleMapContainer: React.FC<MapContainerProps> = ({
                                                             apiKey,
                                                             originAddress,
                                                             finalDestination,
                                                             parkingLotCoords,
                                                             handleAddressSubmit,
                                                         }) => {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: apiKey,
        libraries: libraries
    });
    const [hasSubmitted, setHasSubmitted] = useState(false);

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
            <div className="w-full">
                <AddressInputBox onSubmit={handleAddressSubmit} isLoaded={isLoaded} />
            </div>
            <div className="h-[calc(100vh-200px)] w-full p-5">
                <DirectingMap
                    startPoint={originAddress}
                    destination={finalDestination}
                    parkingLotWaypoint={parkingLotCoords}
                    isLoaded={isLoaded}
                />
            </div>
        </>
    );
};

export default GoogleMapContainer;