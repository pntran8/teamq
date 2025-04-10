import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import 'boxicons/css/boxicons.min.css';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import { adminState } from '../components/IsAdmin.ts';
var LoginForm = function () {
    // Define and initialize state for the username, password, and rememberMe checkbox
    var _a = useState(''), username = _a[0], setUsername = _a[1];
    var _b = useState(''), password = _b[0], setPassword = _b[1];
    var _c = useState(false), rememberMe = _c[0], setRememberMe = _c[1];
    var _d = useState(''), error = _d[0], setError = _d[1];
    var navigate = useNavigate();
    // Run on component mount to check if credentials exist in localStorage
    useEffect(function () {
        // Check localStorage for saved username and password
        var savedUsername = localStorage.getItem('username');
        var savedPassword = localStorage.getItem('password');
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
    var handleSubmit = function (event) {
        event.preventDefault();
        // Check for admin credentials
        if (username === 'admin' && password === 'admin') {
            // Clear any previous errors
            setError('');
            // Save the credentials to localStorage if "Remember me" is checked
            if (rememberMe) {
                localStorage.setItem('username', username);
                localStorage.setItem('password', password);
            }
            else {
                // else, if "Remember me" is not checked, clear credentials from localStorage
                localStorage.removeItem('username');
                localStorage.removeItem('password');
            }
            // log the successful login
            console.log("Logged in with Username: ".concat(username, " and Password: ").concat(password));
            adminState.isAdmin = true;
            navigate('/directory', { state: adminState.isAdmin });
            //clearFields(event);
        }
        else {
            // Error for invalid credentials
            setError('Invalid username or password');
            console.log('Login failed: Invalid credentials');
        }
    };
    return (_jsxs("div", { className: "max-h-full-h-screen h-screen bg-gradient-to-r from-highlight to-contrast flex flex-col relative", children: [_jsx(HomePageHeader, {}), _jsxs("div", { className: "min-h-screen w-full flex items-center justify-end bg-cover bg-center relative", style: { backgroundImage: 'url(../../public/hospitalblurry.jpg)' }, children: [_jsx("div", { className: "text-center absolute top-45 right-170 text-4xl font-bold text-[#1e2749]", children: "Find the right path to your doctor" }), _jsx("div", { className: "italic absolute top-75 right-180 text-3xl text-[#1e2749]", children: "Make Navigation Easier" }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-[#00B1FF]/30 to-white/10 z-0" }), _jsx("div", { className: "relative z-10 bg-[#98aad2e6] text-[#1e2749] w-[520px] h-[690 px] max-w-md rounded-4xl px-8 py-10 shadow-lg mr-20", children: _jsxs("form", { onSubmit: handleSubmit, children: [_jsx("h1", { className: "text-3xl font-bold text-center mb-8 font-poppins", children: "Login" }), _jsxs("div", { className: "relative mb-6 ", children: [_jsx("input", { type: "text", placeholder: "Username", required: true, value: username, onChange: function (e) { return setUsername(e.target.value); }, className: "w-full h-12 rounded-full border-2 border-white/20 bg-transparent pt-4px px-5 pr-30 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none" }), _jsx("i", { className: "bx bxs-user absolute top-3.5 right-4 text-lg text-[#1e2749]" })] }), _jsxs("div", { className: "relative mb-6", children: [_jsx("input", { type: "password", placeholder: "Password", required: true, value: password, onChange: function (e) { return setPassword(e.target.value); }, className: "w-full h-12 rounded-full border-2 border-white/20 bg-transparent py-3 px-5 pr-12 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none" }), _jsx("i", { className: "bx bxs-lock-alt absolute top-3.5 right-4 text-lg text-[#1e2749]" })] }), _jsx("div", { className: "flex items-center mb-2", children: _jsxs("label", { className: "flex items-center text-sm cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: rememberMe, onChange: function (e) { return setRememberMe(e.target.checked); }, className: "translate-y-[-0.5rem] mr-2" }), _jsxs("span", { className: "whitespace-nowrap translate-y-[-0.8rem]", children: [' ', "Remember me"] })] }) }), _jsx("button", { type: "submit", className: "w-full h-12 rounded-full bg-[#EBF4F9] font-family:oswald font-semibold text-base hover:bg-[#e0e0dc] transition-colors duration-200", children: "Login" })] }) })] })] }));
};
export default LoginForm;
