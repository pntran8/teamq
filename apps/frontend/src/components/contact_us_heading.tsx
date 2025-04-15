import React from 'react';
import ButtonBanner from "./button-banner.tsx";
import LogoBanner from "./logo-banner.tsx";
import ButtonBannerButton from "./button-banner-button.tsx";

const HomePageHeader = () => {
    return (
        <div className="h-35 min-w-1em w-full p-0 m-0 z-10">
            <LogoBanner />

                {/* Navigation Buttons Section (evenly spaced to the right) */}
                <div className="flex-grow flex items-start justify-evenly w-[50%] ml-3 text-lg text-black font-thin">
                    <ButtonBannerButton href="/directory" text="Directory" />
                    <ButtonBannerButton href="" text="Appointments" />
                    <ButtonBannerButton href="" text="Contact Us" />
                </div>
            </div>
    );
};

export default HomePageHeader;
