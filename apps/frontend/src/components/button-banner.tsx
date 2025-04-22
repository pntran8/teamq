import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import {useAdminState} from "./IsAdmin.ts";
import { FiBook, FiHome, FiCalendar, FiPhone, FiSettings, FiMapPin } from 'react-icons/fi';
import {useAuth0} from "@auth0/auth0-react";
import {UserID} from "./UserID.tsx";

const ButtonBanner = () => {
    const isAdmin = useAdminState(); // Determine if the current user is an admin
    const {isAuthenticated} = useAuth0();
    console.log("is admin in button banner: ", isAdmin);
    console.log("this is to test userid: ", UserID());


    return (
        // Container for the entire button banner
        <div className="bg-[#6D9396] text-white flex items-center justify-between px-30 py-2.5 w-fit shadow-sm font-poppins rounded-full mx-auto">

            {/* Center navigation buttons */}
            <div className="flex justify-center items-center gap-30 flex-1">
                <ButtonBannerButton href="/directory" text={<><FiMapPin className="inline mr-2" />Directory</>} />
                <ButtonBannerButton href="/ContactUs" text={<><FiPhone className="inline mr-2" />Contact Us</>} />
                <ButtonBannerButton href="/ForKids" text={<><FiBook className="inline mr-2" />For Kids</>} />
                {isAuthenticated &&  <ButtonBannerButton href="/dashboard" text={<><FiCalendar className="inline mr-2" />Requests</>} /> }
                {isAdmin && <ButtonBannerButton href="/AdminPage" text={<><FiSettings className="inline mr-2" />Admin Page</>} />}
            </div>
        </div>
    );
};

export default ButtonBanner;
