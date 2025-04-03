import React from 'react';
import DirectoryBanner from '../components/directory-banner.tsx'

const DirectoryPage = () => {
    return (
        <div>
            <DirectoryBanner/>
            <div className="flex justify-center items-center p-20 bg-highlight">
                <img src="public/20_22_Patriot_Place_Map.png" width = '750' alt="20_22_Patriot_Place_Map.png.jpg"/>
            </div>
        </div>
    );
};

export default DirectoryPage;
