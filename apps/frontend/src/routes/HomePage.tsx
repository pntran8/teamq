import React from 'react';
import HomePageHeader from "../components/home-page-header.tsx";
import HomePageFooter from "../components/home-page-footer.tsx";

const HomePage = () => {
    return (
        <div className="h-screen bg-linear-to-r from-highlight  to-contrast">
            <HomePageHeader/>
            <img className="w-screen" src="../../public/HospitalBackDrop.png"  alt="logo"  />
            <HomePageFooter/>
        </div>
    );
};

export default HomePage;
