import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import {useAuth0} from "@auth0/auth0-react";

const HomePage = () => {
    const {isAuthenticated} = useAuth0();
    const navigate = useNavigate();

    const handleGotoDirectory = () => {
        navigate('/directory');
    };

    const handleGoToServiceRequests = function () {
        navigate('/service-requests');
    };

    return (
        <div className="max-h-full-h-screen h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative">
            <div>
                <HomePageHeader />
            </div>

            <div className="relative w-full flex-grow  bg-gradient-to-r from-home-light to-home-dark">
                <img
                    className="w-full"
                    src="../../HospitalBackDrop.png"
                    alt="Hospital Background"
                />

                <div className="text-center absolute top-[10vh] left-[5vw] text-home-light text-[2vw] resize font-bold">
                    <p>
                        Welcome to the Brigham and Women’s
                        <br />
                        <span>Hospital Home Page.</span>
                    </p>
                </div>

                <div className="absolute bottom-0 -translate-y-1/10 flex justify-center w-full px-10 gap-10 pb-10 flex-wrap">
                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGotoDirectory}
                    >
                        <img
                            className="w-1/5 pb-5"
                            src="../../public/building_dir.png"
                            alt="Building Directory"
                        />
                        <p>Building Directory</p>
                    </button>

                    {isAuthenticated &&
                        <button
                            className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                            type="button"
                            onClick={handleGoToServiceRequests}
                        >
                            <img
                                className="w-1/5 pb-5"
                                src="../../public/interpreter.png"
                                alt="Interpreter Request"
                            />
                            <p>Services Request</p>
                        </button>
                    }

                </div>
            </div>

            <HomePageFooter />
        </div>
    );
};

export default HomePage;
