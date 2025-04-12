import React, { useEffect, useState } from 'react';
import 'boxicons/css/boxicons.min.css';
import {useNavigate} from "react-router-dom";
import ButtonBannerButton from "../components/button-banner-loginform.tsx";
import {useAuth0} from "@auth0/auth0-react";
import {adminState} from "../components/IsAdmin.ts"

const Login: React.FC = () => {
    const navigate = useNavigate();
    const {logout, user, isAuthenticated, isLoading} = useAuth0();

    useEffect(() => {
        console.log("is authenticated: ", isAuthenticated);
        console.log("user: ", user);
    }, [isAuthenticated, user]);

    useEffect(() => {
        if (!isAuthenticated) {
            adminState.isAdmin = false;
            navigate('/login');
        }
    }, [isAuthenticated]);

    if (isLoading) {
        return (
            <div className="bg-green5">
                Loading...
            </div>
        )
    }

    return (
        <div className=" h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative ">
            <ButtonBannerButton />

            <div
                className="h-[90vh] w-full flex items-center justify-end bg-cover bg-center relative"
                style={{ backgroundImage: 'url(../../public/hospitalblurry.jpg)' }}
            >
                <div className="text-center absolute top-40 right-170 text-4xl font-bold text-[#1e2749]/90 z-20">
                    Find the right path to your doctor
                </div>

                <div className="italic absolute top-75 right-180 text-3xl text-[#1e2749]/90 z-20">
                    Make Navigation Easier
                </div>

                <div className="absolute inset-0 bg-gradient-to-b from-[#00B1FF]/30 to-white/10 z-10"></div>

                <div className="relative z-10 bg-[#98aad2e6] text-[#1e2749] w-[520px] h-[690 px] max-w-md rounded-4xl px-8 py-10 shadow-lg mr-20 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300">
                    {isAuthenticated && (
                        <button onClick={async () => {
                            logout({
                                logoutParams: { returnTo: window.location.origin }
                            })
                        }}>
                            Sign Out
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;