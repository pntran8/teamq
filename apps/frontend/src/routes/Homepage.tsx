import React, {useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import {useAuth0} from "@auth0/auth0-react";
import GoogleMap3D from '../components/GoogleMap3D';
import { UserID } from '../components/UserID';

const HomePage = () => {
    const {isAuthenticated, user} = useAuth0();
    const navigate = useNavigate();
    let firstTime:boolean = true;
    const userID = UserID();

    const onLoad = () => {
        const hasVisited = localStorage.getItem('hasVisited');

        if (isAuthenticated && !hasVisited) {
            // Make the API call to create employee
            fetch('http://localhost:3001/api/employee', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eid: userID,
                    name: user?.name,
                    dept: user["https://brighamsandwomens.com/department"],
                    email: user?.email
                })
            });

            localStorage.setItem('hasVisited', 'true');
        }

        if (!isAuthenticated) {
            // Reset visit count when logged out
            localStorage.removeItem('hasVisited');
        }
    };

    useEffect(() => {
        onLoad();
    })


    const handleGotoDirectory = () => {
        navigate('/directory');
    };

    const handleGoToServiceRequests = function () {
        navigate('/dashboard');
    };

    return (
        <div className="max-h-full-h-screen h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative">
            <div>
                <HomePageHeader />
            </div>

            <div className="relative w-full flex-grow bg-gradient-to-r from-home-light to-home-dark">
                <GoogleMap3D />

                <div className="text-center absolute top-[10vh] left-[5vw] text-home-light text-[2vw] resize font-bold pointer-events-none">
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
