import React from 'react';
import { useNavigate } from "react-router-dom";
import LoginForm from "./LoginForm";
import DirectoryPage from "./directory-page";
import MedicalDeviceRequestForm from "./MedicalRequestForm.tsx";

import HomePageHeader from "../components/home-page-header";
import HomePageFooter from "../components/home-page-footer";

const HomePage = () => {
    const navigate = useNavigate();

    const handleGotoLogin = () => {
        navigate("/login");
    };

    const handleGotoDirectory = () => {
        navigate("/directory");
    };

    const handleGoToMedicalDevice = () => {
        navigate("/request-device");
    };

    const handleGoToInterpreterRequest = () => {
        navigate("/interpreter-request");
    };

    const handleGoToServiceRequests = () => {
        navigate("/service-requests");
    };

    return (
        <div className="h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative">
            <HomePageHeader />

            <div className="relative w-full flex-grow pb-50 bg-gradient-to-r from-highlight to-contrast">
                <img className="w-full" src="../../public/HospitalBackDrop.png" alt="Hospital Background" />

                <div className="text-center absolute top-[10vh] left-[5vw] text-highlight text-[2vw] resize font-bold">
                    <p>
                        Welcome to the Brigham and Women’s
                        <p>Hospital Home Page.</p>
                    </p>
                </div>

                <div className="absolute bottom-0 -translate-y-1/10 flex justify-center w-full px-10 gap-10 pb-10 flex-wrap">
                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGotoLogin}
                    >
                        <img className="w-1/5 pb-5" src="../../public/staff_login.png" alt="Staff Login" />
                        <p>Staff Login</p>
                    </button>

                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGotoDirectory}
                    >
                        <img className="w-1/5 pb-5" src="../../public/building_dir.png" alt="Building Directory" />
                        <p>Building Directory</p>
                    </button>

                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGoToMedicalDevice}
                    >
                        <img className="w-1/5 pb-5" src="../../public/medical_services.png" alt="Medical Services" />
                        <p>Medical Services</p>
                    </button>

                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGoToInterpreterRequest}
                    >
                        <img className="w-1/5 pb-5" src="../../public/interpreter.png" alt="Interpreter Request" />
                        <p>Interpreter Request</p>
                    </button>

                    <button
                        className="bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400"
                        type="button"
                        onClick={handleGoToServiceRequests}
                    >
                        <img className="w-1/5 pb-5" src="../../public/SRF_logo.png" alt="Service Requests" />
                        <p>Service Requests</p>
                    </button>
                </div>
            </div>

            {/* Footer Stays at the Bottom */}
            <HomePageFooter />
        </div>
    );
};

export default HomePage;
