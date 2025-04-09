import React from 'react';
import LogoBanner from "./LogoBanner.tsx";
import ButtonBanner from "./button-banner.tsx";

const HomePageHeader = () => {
    return (
        <div className="h-1/4">
            <LogoBanner />
            <ButtonBanner />
        </div>
    );
};

export default HomePageHeader;
