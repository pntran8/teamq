import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";

export type ButtonBannerProps = {
    isAdmin: boolean;
};

const ButtonBanner = ({ isAdmin }: ButtonBannerProps) => {
    return (
        <div className="bg-contrast flex mb-4 h-20">
            <div className="flex justify-center items-center w-1/8 hover:bg-[#161f3b]">
                <ButtonBannerButton href="" text="Departments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-[#161f3b]">
                <ButtonBannerButton href="/directory" text="Directory"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-[#161f3b]">
                <ButtonBannerButton href="" text="Appointments"></ButtonBannerButton>
            </div>
            <div className="flex justify-center items-center w-1/8 hover:bg-[#161f3b]">
                <ButtonBannerButton href="/ContactUs" text="Contact Us"></ButtonBannerButton>
            </div>
            {isAdmin && (
                <div className="flex justify-center items-center w-1/8 hover:bg-[#161f3b]">
                    <ButtonBannerButton href="/AdminPage" text="Admin Page"></ButtonBannerButton>
                </div>
            )}
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
            <div className="flex justify-center items-center w-1/8"></div>
        </div>
    );
};

export default ButtonBanner;
