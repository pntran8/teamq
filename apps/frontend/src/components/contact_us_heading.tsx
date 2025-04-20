import React from 'react';
import ButtonBanner from "./button-banner.tsx";
import LogoBanner from "./logo-banner.tsx";
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import {Link} from "react-router-dom";
import { FiCalendar, FiPhone, FiMapPin } from 'react-icons/fi';
import { TbHorseToy } from "react-icons/tb";

const HomePageHeader = () => {
    return (
        <div className="flex items-center justify-between w-full px-6 py-4 bg-[#6D9396] z-10">
            {/* Logo on the left */}
            <Link to="/">
                <img src="/Group_2.svg" alt="logo"
                     className="h-7 cursor-pointer" />
            </Link>

            {/* Nav buttons in the center */}
            <div className="flex justify-center items-center gap-40 text-white text-l font-poppins">
                <ButtonBannerButton href="/directory" text={<><FiMapPin className="inline mr-2" />Directory</>} />
                <ButtonBannerButton href="/dashboard" text={<><FiCalendar className="inline mr-2" />Requests</>} />
                <ButtonBannerButton href="/ContactUs" text={<><FiPhone className="inline mr-2" />Contact Us</>} />
                <ButtonBannerButton href="/ForKids" text={<><TbHorseToy className="inline mr-2" />For Kids</>} />
            </div>

            {/* Profile icon on the right */}
            <ProfileIcon />
        </div>
    );
};
export default HomePageHeader;
