import React from 'react';
import HomePageBanner from '../components/home-page-banner.tsx'

const HomePage = () => {
    return (
        <div>
            <HomePageBanner/>
            <div class="flex justify-center items-center p-20">
                <img src="public/20_22_Patriot_Place_Map.png" width = '750' alt="20_22_Patriot_Place_Map.png.jpg"/>
            </div>
        </div>
    );
};

export default HomePage;
