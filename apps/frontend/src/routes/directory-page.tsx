import React from 'react';
import DirectoryBanner from '../components/directory-banner';
import { OSMMap } from '../components/Leaflet.js';

const DirectoryPage = () => {
    return (
        <div>
            <DirectoryBanner />
            <div className="flex justify-center items-center min-h-screen bg-[#98aad2]">
                <OSMMap/>
            </div>
        </div>
    );
};

export default DirectoryPage;
