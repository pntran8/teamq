import React from 'react';
import ButtonBanner from "./button-banner.tsx";
import LogoBanner from "./logo-banner.tsx";

const HomePageHeader = () => {
    return (
        <div className="h-35 min-w-1em w-full p-0 m-0 z-20">
            <LogoBanner />
            <ButtonBanner />
        </div>
    );
};

export default HomePageHeader;
