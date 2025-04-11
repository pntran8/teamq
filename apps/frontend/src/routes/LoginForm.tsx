import React, { useEffect, useState } from 'react';
import 'boxicons/css/boxicons.min.css';
import {useNavigate} from "react-router-dom";
import DirectoryPage from './directory-page';
import ButtonBannerButton from "../components/button-banner-loginform.tsx";
import Back_button from "../components/back_button.tsx";
import {useAuth0} from "@auth0/auth0-react";

const LoginForm: React.FC = () => {
    // Define and initialize state for the username, password, and rememberMe checkbox
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [rememberMe, setRememberMe] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const navigate = useNavigate();
    let isAdmin: boolean = false;
    const {loginWithRedirect, isAuthenticated} = useAuth0();
    

    // Run on component mount to check if credentials exist in localStorage
    useEffect(() => {
        // Check localStorage for saved username and password
        const savedUsername = localStorage.getItem('username');
        const savedPassword = localStorage.getItem('password');
        //if found, enter the saved credentials
        if (savedUsername && savedPassword) {
            setUsername(savedUsername);
            setPassword(savedPassword);
            setRememberMe(true);
        }
    }, []);

    /*
    const clearFields(event: React.FormEvent){
        Array.from(event.target).forEach((e) => (e.value = ""));
    }
     */

    // Form submission
    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        // Check for admin credentials
        if (username === 'admin' && password === 'admin') {
            // Clear any previous errors
            setError('');

            // Save the credentials to localStorage if "Remember me" is checked
            if (rememberMe) {
                localStorage.setItem('username', username);
                localStorage.setItem('password', password);
            } else {
                // else, if "Remember me" is not checked, clear credentials from localStorage
                localStorage.removeItem('username');
                localStorage.removeItem('password');
            }

            // log the successful login
            console.log(`Logged in with Username: ${username} and Password: ${password}`);

            // Redirect to the main application page
            isAdmin=true;
            navigate('/directory');
            //clearFields(event);

        } else {
            // Error for invalid credentials
            setError('Invalid username or password');
            console.log('Login failed: Invalid credentials');
        }
    };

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

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#00B1FF]/30 to-white/10 z-10"></div>

                <div className="relative z-10 bg-[#98aad2e6] text-[#1e2749] w-[520px] h-[690 px] max-w-md rounded-4xl px-8 py-10 shadow-lg mr-20">
                    {/*
                        <form onSubmit={handleSubmit}>
                            <h1 className="text-3xl font-bold text-center mb-8 font-poppins">
                                Login
                            </h1>

                            <div className="relative mb-6 ">
                                <input
                                    type="text"
                                    placeholder="Username"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full h-12 rounded-full border-2 border-white/20 bg-transparent pt-4px px-5 pr-30 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none"
                                />
                                <i className="bx bxs-user absolute top-3.5 right-4 text-lg text-[#1e2749]"></i>
                            </div>

                            <div className="relative mb-6">
                                <input
                                    type="password"
                                    placeholder="Password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-12 rounded-full border-2 border-white/20 bg-transparent py-3 px-5 pr-12 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none"
                                />
                                <i className="bx bxs-lock-alt absolute top-3.5 right-4 text-lg text-[#1e2749]"></i>
                            </div>

                            <div className="flex items-center mb-2">
                                <label className="flex items-center text-sm cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="translate-y-[-0.5rem] mr-2"
                                    />
                                    <span className="whitespace-nowrap translate-y-[-0.8rem]">
                                        {' '}
                                        Remember me
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="w-full h-12 rounded-full bg-[#EBF4F9] font-family:oswald font-semibold text-base hover:bg-[#e0e0dc] transition-colors duration-200"
                            >
                                Login
                            </button>

                            <div className="mt-4">
                                <Back_button />
                            </div>
                        </form>
                    */}

                    {!isAuthenticated && (
                        <button onClick={() => loginWithRedirect()}>
                            Sign In
                        </button>
                    )}


                </div>
            </div>
        </div>
    );
};

export default LoginForm;