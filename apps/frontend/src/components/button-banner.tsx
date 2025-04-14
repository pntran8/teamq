import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import {useAdminState} from "./IsAdmin.ts";
import {useAuth0} from "@auth0/auth0-react";
import {UserID} from "./UserID.tsx";

const ButtonBanner = () => {
    const isAdmin = useAdminState();
    console.log("is admin in button banner: ", isAdmin);
    console.log("this is to test userid: ", UserID());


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
            {isAdmin && (
                <div className="flex justify-center items-center w-1/6 hover:bg-other-mid">
                    <ButtonBannerButton href="/AdminPage" text="Admin Page"></ButtonBannerButton>
                </div>
            )}
            <div className="flex justify-center items-center w-1/6"></div>
            <div className="flex justify-center items-center w-1/6"></div>
            <div className="w-full flex justify-end p-4">
                <ProfileIcon />
            </div>
        </div>
    );
};

export default ButtonBanner;
