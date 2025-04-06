import React, { useEffect } from 'react';
import L from 'leaflet'; // Import Leaflet

// Optional: You can create a functional component with types for props if needed
const MapComponent: React.FC = () => {
    useEffect(() => {
        // Initialize map
        const map = L.map('map').setView([51.505, -0.09], 13); // Centering the map (lat, lng)

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        // Add a marker to the map
        L.marker([51.505, -0.09]).addTo(map)
            .bindPopup('<b>Hello world!</b><br>I am a popup.')
            .openPopup();

        // Optional: Return cleanup function to remove map on component unmount
        return () => {
            map.remove();
        };
    }, []); // Empty dependency array to run once when the component mounts

    return <div id="map" style={{ height: '500px', width: '100%' }}></div>;
};

export default MapComponent;
