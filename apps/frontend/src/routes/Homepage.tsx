import React from 'react';
import { useNavigate } from 'react-router-dom';
import Login from './Login.tsx';
import DirectoryPage from './directory-page';
import MedicalDeviceRequestForm from './MedicalRequestForm.tsx';

import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import { adminState } from '../components/IsAdmin.ts';

const HomePage = () => {
    const navigate = useNavigate();

    const handleGotoLogin = () => {
        navigate('/login');
    };

    const handleGotoLogout = () => {
        navigate('/logout');
    };

    const handleGotoDirectory = () => {
        navigate('/directory');
    };

    const handleGoToMedicalDevice = () => {
        navigate('/request-device');
    };

    const handleGoToInterpreterRequest = () => {
        navigate('/interpreter-request');
    };

    const handleGoToServiceRequests = function () {
        navigate('/service-requests');
    };

    const handleGoToContactUs = function () {
        navigate('/contact-us');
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
                    {!adminState.isAdmin && (
                        <button
                            className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                            type="button"
                            onClick={handleGotoLogin}
                        >
                            <img
                                className="w-1/5 pb-5"
                                src="../../staff_login.png"
                                alt="Staff Login"
                            />
                            <p>Staff Login</p>
                        </button>
                    )}
                    {adminState.isAdmin && (
                        <button
                            className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                            type="button"
                            onClick={handleGotoLogout}
                        >
                            <img
                                className="w-1/5 pb-5"
                                src="../../staff_login.png"
                                alt="Staff Login"
                            />
                            <p>Logout</p>
                        </button>
                    )}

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
                </div>
            </div>

            <HomePageFooter />
        </div>
    );
};

export default HomePage;
