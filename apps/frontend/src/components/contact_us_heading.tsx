import React from 'react';
import ButtonBanner from "./button-banner.tsx";
import LogoBanner from "./logo-banner.tsx";
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import {Link} from "react-router-dom";

const HomePageHeader = () => {
    return (
        <div className="flex items-center justify-between w-full px-6 py-4 bg-[#6D9396] z-10">
            {/* Logo on the left */}
            <Link to="/">
                <img src="/Group_3.svg" alt="logo"
                     className="h-6.5 cursor-pointer " />
            </Link>

            {/* Nav buttons in the center */}
            <div className="flex justify-center items-center gap-40 text-white text-l font-poppins">
                <ButtonBannerButton href="/directory" text="Directory" />
                <ButtonBannerButton href="/appointments" text="Appointments" />
                <ButtonBannerButton href="/ContactUs" text="Contact Us" />
            </div>

            {/* Profile icon on the right */}
            <ProfileIcon />
        </div>
    );
};
export default HomePageHeader;
