import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";

const ButtonBanner = () => {
    return (
        <div className="bg-other-mid flex h-20">
            <div className="flex justify-center items-center w-1/8 hover:bg-other-dark">
                <ButtonBannerButton href="" text="Departments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-other-dark">
                <ButtonBannerButton href="/directory" text="Directory"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-other-dark">
                <ButtonBannerButton href="" text="Appointments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-other-dark">
                <ButtonBannerButton href="" text="Contact Us"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-other-dark">
                <ButtonBannerButton href="/AdminPage" text="Admin Page"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
        </div>
    );
};

export default ButtonBanner;
