import React from 'react';
import ButtonBanner from "./button-banner.tsx";
import LogoBanner from "./logo-banner.tsx";
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import { FiBook, FiHome, FiCalendar, FiPhone, FiSettings, FiMapPin } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';
import {useAdminState} from "./IsAdmin.ts";
import {useAuth0} from "@auth0/auth0-react";
import {UserID} from "./UserID.tsx";
import ForKids from "../routes/ForKids.tsx";
import VoiceInput from "./VoiceInput.tsx";
import {useSpeech} from "./SpeechContext";


const HomePageHeader = () => {
    const isAdmin = useAdminState(); // Determine if the current user is an admin
    const {isAuthenticated} = useAuth0();
    const {language} = useSpeech();
    /*console.log("is admin in button banner: ", isAdmin);
    console.log("this is to test userid: ", UserID());*/

    return (
        <div className="flex items-center justify-between w-full px-6 py-2 bg-[#6D9396] text-white font-poppins z-10">
            {/* Logo on the left */}
            <Link to="/">
                <img src="/Group_2.svg" alt="logo"
                     className="cursor-pointer" />
            </Link>

            {/* Nav buttons in the center */}
            <div className="flex justify-center items-center gap-3 text-white text-sm font-poppins w-full px-6 py-4 bg-[#6D9396] z-10">
            <ButtonBannerButton href="/directory" text={<><FiMapPin className="inline mr-2" />Directory</>} />
                <ButtonBannerButton href="/ContactUs" text={<><FiPhone className="inline mr-2" />Contact Us</>} />
                <ButtonBannerButton href="/ForKids" text={<><FiBook className="inline mr-2" />For Kids</>} />
                {isAuthenticated &&  <ButtonBannerButton href="/dashboard" text={<><FiCalendar className="inline mr-2" />Requests</>} /> }
                {isAdmin && <ButtonBannerButton href="/AdminPage" text={<><FiSettings className="inline mr-2" />Admin Page</>} />}
            </div>

            {/* Profile icon on the right */}
            <VoiceInput textcolor="white"/>
            <ProfileIcon />
        </div>
    );
};
export default HomePageHeader;
