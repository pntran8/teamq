/* import React, { useEffect } from "react";

const Map = () => {
    useEffect(() => {
        // Load the Google Maps API script dynamically
        const loadScript = () => {
            const script = document.createElement("script");
            script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&callback=initMap`;
            script.async = true;
            script.defer = true;
            document.body.appendChild(script);
        };

        // Initialize the map
        window.initMap = () => {
            const location = { lat: 37.7749, lng: -122.4194 }; // San Francisco
            const map = new google.maps.Map(document.getElementById("map"), {
                zoom: 12,
                center: location,
            });

            // Add a marker
            new google.maps.Marker({
                position: location,
                map: map,
            });
        };

        loadScript();

        // Cleanup on component unmount
        return () => {
            delete window.initMap;
        };
    }, []);

    return (
        <div className="flex justify-center items-center min-h-screen bg-[#98aad2]">
            <div
                id="map"
                style={{
                    width: "100%",
                    height: "100%",
                    minHeight: "500px", // Ensure a visible height
                }}
            ></div>
        </div>
    );
};

export default Map;
 */

import {AdvancedMarker, APIProvider, Map} from '@vis.gl/react-google-maps';

function MapWrapper() {

    const position = {lat: 53.54992, lng: 10.00678};
    return (
        <APIProvider apiKey={"asdfasdfsdf"}>
            <Map
                style={{width: '100vw', height: '100vh'}}
                defaultCenter={{lat: 22.54992, lng: 0}}
                defaultZoom={3}
                gestureHandling={'greedy'}
                disableDefaultUI={true}
            />
        </APIProvider>
    );
}
export default MapWrapper;