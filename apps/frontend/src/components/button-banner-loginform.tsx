import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";

const ButtonBannerLoginForm = () => {
    return (
        <div className="bg-contrast flex items-center h-20 px-4 bg-[#032E58]/100">
            {/* Logo Section */}
            <div className="flex-grow">
                <img
                    src="/public/Group.svg"
                    alt="logo"
                    width="300"
                    className="filter invert brightness-0"
                />
            </div>

            {/* Navigation Buttons Section (evenly spaced to the right) */}
            <div className="flex-grow flex justify-evenly ml-1 space-x-1 text-lg text-[#E1E7FF]/100 font-semibold ">
                <ButtonBannerButton href="/directory" text="Directory" />
                <ButtonBannerButton href="" text="Appointments" />
                <ButtonBannerButton href="" text="Contact Us" />
            </div>
        </div>
    );
};

export default ButtonBannerLoginForm;