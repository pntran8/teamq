import React from 'react';
import {useJsApiLoader,GoogleMap} from '@react-google-maps/api'
import {AdvancedMarker} from '@vis.gl/react-google-maps'

const center = {lat:42.09270062161658, lng: -71.2659811213123};

const DirectingMap = () =>
{
    const {isLoaded} = useJsApiLoader(
        {
            googleMapsApiKey: import.meta.env.VITE_APP_GOOGLE_MAPS_API_KEY,
            libraries:['marker']
        }
    )

    if (!isLoaded)
    {
        return (
            <div className="max-w-100 max-h-100">
                <div className="space-x-3">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg"
                             fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                    stroke-width="4"></circle>
                            <path className="opacity-75" fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Loading Map...
                </div>
            </div>
        );
    }
    return (
        <div className="flex-column items-center h-100 w-100">
            <GoogleMap
                center={center}
                zoom={17}
                mapContainerStyle={{ width: '100%', height: '100%'}}
                options={{mapTypeId: 'satellite', streetViewControl: false, mapTypeControl: false, fullscreenControl: false}}
            >
                {
                    <AdvancedMarker position={center}/>
                }
            </GoogleMap>
        </div>
    );
};

export default DirectingMap;
