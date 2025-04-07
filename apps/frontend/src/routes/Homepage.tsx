import React from 'react';
import HomePageHeader from "../components/home-page-header.tsx";
import HomePageFooter from "../components/home-page-footer.tsx";

const HomePage = () => {
    return (
        <div className="h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative">
            <HomePageHeader />

            <div className="relative w-full flex-grow pb-50 bg-gradient-to-r from-highlight to-contrast">
                <img className="w-full" src="../../public/HospitalBackDrop.png" alt="logo" />

                <div className="text-center absolute top-[10vh] left-[5vw] text-highlight text-[2vw] resize font-bold ">
                    <p>Welcome to the Bingham and Women’s <p>Hospital home page.</p> </p>
                </div>

                <div className="absolute bottom-0 -translate-y-1/10 flex justify-center w-full px-10 gap-10 pb-10">
                    <button className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75" type="button">
                        <img className="w-1/5 pb-5" src="../../public/staff_login.png" alt="logo"/>
                        <p>Staff Login</p>
                    </button>
                    <button className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75" type="button">
                        <img className="w-1/5 pb-5" src="../../public/building_dir.png" alt="logo"/>
                        <p>Building Directory</p>
                    </button>
                    <button className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75" type="button">
                        <img className="w-1/5 pb-5" src="../../public/medical_services.png" alt="logo"/>
                        <p>Medical Services</p>
                    </button>
                </div>
            </div>

            {/* Footer Stays at the Bottom */}
            <HomePageFooter />
        </div>
    );
};

export default HomePage;
