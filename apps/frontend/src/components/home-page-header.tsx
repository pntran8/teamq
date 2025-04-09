import React from 'react';
import LogoBanner from "./logo-banner.tsx";
import ButtonBanner from "./button-banner.tsx";
import { ButtonBannerProps } from './button-banner.tsx';
type HomePageHeaderProps = ButtonBannerProps;

const HomePageHeader = ({ isAdmin }: HomePageHeaderProps) => {
    return (
        <div className="min-h-1/5">
            <LogoBanner />
            <ButtonBanner isAdmin={isAdmin} />
        </div>
    );
};

export default HomePageHeader;
