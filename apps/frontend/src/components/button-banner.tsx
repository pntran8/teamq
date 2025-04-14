import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import ButtonBannerButton from "./button-banner-button.tsx";
import ProfileIcon from "./ProfileIcon.tsx";
import {useAdminState} from "./IsAdmin.ts";
import { FiBook, FiHome, FiCalendar, FiPhone, FiSettings, FiMapPin } from 'react-icons/fi';
import { FaBook, FaHome, FaCalendarAlt, FaPhoneAlt, FaTools, FaRegHospital } from 'react-icons/fa';

const ButtonBanner = () => {
    const isAdmin = useAdminState(); // Determine if the current user is an admin
    console.log("is admin in button banner: ", isAdmin);

    return (
        // Container for the entire button banner
        <div className="bg-[#6D9396] text-white flex items-center justify-between px-10 py-2 w-fit shadow-sm font-poppins rounded-full mx-auto">

            {/* Center navigation buttons */}
            <div className="flex justify-center items-center gap-20 flex-1">
                <ButtonBannerButton href="/departments" text={<><FaRegHospital className="inline mr-2" />Hospital Departments</>} />
                <ButtonBannerButton href="/directory" text={<><FiMapPin className="inline mr-2" />Directory</>} />
                <ButtonBannerButton href="/appointments" text={<><FiCalendar className="inline mr-2" />Appointment</>} />
                <ButtonBannerButton href="/ContactUs" text={<><FiPhone className="inline mr-2" />Contact Us</>} />
                {isAdmin && <ButtonBannerButton href="/AdminPage" text={<><FiSettings className="inline mr-2" />Admin Page</>} />}
            </div>
        </div>
    );
};

export default ButtonBanner;
