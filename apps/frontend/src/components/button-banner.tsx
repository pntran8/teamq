import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";
import {adminState} from "./IsAdmin.ts";

const ButtonBanner = () => {
    return (
        <div className="bg-other-dark flex flex-row h-1/2">
            <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                <ButtonBannerButton href="/" text="Home"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                <ButtonBannerButton href="/directory" text="Directory"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                <ButtonBannerButton href="" text="Appointments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                <ButtonBannerButton href="/ContactUs" text="Contact Us"></ButtonBannerButton>
            </div>
            {adminState.isAdmin && (
                <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                    <ButtonBannerButton href="/AdminPage" text="Admin Page"></ButtonBannerButton>
                </div>
            )}
            {adminState.isAdmin && (
                <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                    <ButtonBannerButton href="/profile" text="View Profile"></ButtonBannerButton>
                </div>
            )}
            <div className="flex justify-center items-center w-1/6"></div>
            <div className="flex justify-center items-center w-1/6"></div>
        </div>
    );
};

export default ButtonBanner;
