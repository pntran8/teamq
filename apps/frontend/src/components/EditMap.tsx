import { GoogleMap, useJsApiLoader } from '@react-google-maps/api';
import {useCallback, useState} from 'react';
import DirectingMap from "./DirectingMap.tsx";
import {useNavigate} from "react-router-dom";

export default function EditMap() {
    const [goToMain, setGoToMain] = useState(false);
    const navigate = useNavigate();

    return (
        <div className="w-full h-full relative">
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                options={{
                    mapTypeId: 'roadmap',
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                    draggable: true,
                    gestureHandling: 'cooperative',
                    styles: [
                        {
                            featureType: 'all',
                            elementType: 'labels',
                            stylers: [{ visibility: 'off' }],
                        },
                    ],
                }}
            />

            <div className="absolute top-4 left-4 z-10">
                <button
                    onClick={() => setGoToMain(!goToMain)}
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                >
                    Back to Main Map
                </button>
            </div>

            {goToMain && navigate('/directory')}
        </div>
    );
}