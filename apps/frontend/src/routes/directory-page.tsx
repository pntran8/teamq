import React from 'react';
import DirectoryBanner from '../components/directory-banner';
import { OSMMap } from '../components/Leaflet.js';
import MapWrapper from "../components/Map.tsx";
import AddressInputBox from "../components/AddressInputBox.tsx";

const DirectoryPage = () => {
    return (
        <div>
            <DirectoryBanner />
            <div className="flex-col justify-center items-center min-h-screen bg-[#98aad2]">
                <div>
                    <AddressInputBox/>
                </div>
                <div>
                    <MapWrapper/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryPage;
