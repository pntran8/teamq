import React from 'react';
import HomePageHeader from "../components/home-page-header.tsx";
import HomePageFooter from "../components/home-page-footer.tsx";

const HomePage = () => {
    return (
        <div className="h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative">
            <HomePageHeader />
            <div className="relative">
                <img className="w-full" src="../../public/HospitalBackDrop.png" alt="logo" />
                {/* Button Container Positioned Over the Image */}
                <div className="absolute left-0 right-0 bottom-0 translate-y-1/2 flex justify-between w-full px-4">
                    <button className="border-2 border-solid w-1/3 mx-2 py-20 text-center bg-white bg-opacity-75" type="button">
                        Directory Page
                    </button>
                    <button className="border-2 border-solid w-1/3 mx-2 py-2 text-center bg-white bg-opacity-75" type="button">
                        Login Page
                    </button>
                    <button className="border-2 border-solid w-1/3 mx-2 py-2 text-center bg-white bg-opacity-75" type="button">
                        Submit Service Request
                    </button>
                </div>
            </div>
            <HomePageFooter />
        </div>
    );
};

export default HomePage;
