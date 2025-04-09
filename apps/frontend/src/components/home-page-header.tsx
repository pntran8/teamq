import React from 'react';
import LogoBanner from "./logo-banner.tsx";
import ButtonBanner from "./button-banner.tsx";
import { ButtonBannerProps } from './button-banner.tsx';
import {adminState} from "./IsAdmin.ts";

const HomePageHeader = () => {
    return (
        <div className="h-35">
            <LogoBanner />
            <ButtonBanner isAdmin={adminState.isAdmin} />
        </div>
    );
};

export default HomePageHeader;
