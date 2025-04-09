import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";

export type ButtonBannerProps = {
    isAdmin: boolean;
};

const ButtonBanner = ({ isAdmin }: ButtonBannerProps) => {
    return (
        <div className="bg-other-mid flex h-20">
            <div className="flex justify-center items-center w-1/6 hover:bg-other-dark">
                <ButtonBannerButton href="/directory" text="Directory"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/6 hover:bg-other-dark">
                <ButtonBannerButton href="" text="Appointments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/6 hover:bg-other-dark">
                <ButtonBannerButton href="/ContactUs" text="Contact Us"></ButtonBannerButton>
            </div>
            {isAdmin && (
                <div className="flex justify-center items-center w-1/6 hover:bg-other-dark">
                    <ButtonBannerButton href="/AdminPage" text="Admin Page"></ButtonBannerButton>
                </div>
            )}
            <div className="flex justify-center items-center w-1/6"></div>
            <div className="flex justify-center items-center w-1/6"></div>
        </div>
    );
};

export default ButtonBanner;
