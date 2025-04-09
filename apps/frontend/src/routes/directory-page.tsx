import React from 'react';
import DirectoryBanner from '../components/directory-banner';

const DirectoryPage = () => {
    return (
        <div>
            <DirectoryBanner />
            <div className="flex justify-center items-center min-h-screen bg-[#98aad2]">
                <img src="public/20_22_Patriot_Place_Map.png" width = '750' alt="20_22_Patriot_Place_Map.png.jpg"/>
            </div>
        </div>
    );
};

export default DirectoryPage;
