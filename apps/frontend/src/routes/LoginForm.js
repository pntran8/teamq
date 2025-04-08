import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import 'boxicons/css/boxicons.min.css';
var LoginForm = function () {
    var _a = useState(''), username = _a[0], setUsername = _a[1];
    var _b = useState(''), password = _b[0], setPassword = _b[1];
    var _c = useState(false), rememberMe = _c[0], setRememberMe = _c[1];
    useEffect(function () {
        var savedUsername = localStorage.getItem('username');
        var savedPassword = localStorage.getItem('password');
        if (savedUsername && savedPassword) {
            setUsername(savedUsername);
            setPassword(savedPassword);
            setRememberMe(true);
        }
    }, []);
    var handleSubmit = function (event) {
        event.preventDefault();
        if (rememberMe) {
            localStorage.setItem('username', username);
            localStorage.setItem('password', password);
        }
        else {
            localStorage.removeItem('username');
            localStorage.removeItem('password');
        }
        console.log("Logged in with Username: ".concat(username, " and Password: ").concat(password));
    };
    return (_jsxs("div", { className: "min-h-screen w-full flex items-center justify-center bg-cover bg-center relative", style: { backgroundImage: 'url(../../public/hospitalblurry.jpg)' }, children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-white/10 to-[#b5d6e6b3] z-0" }), _jsx("div", { className: "relative z-10 bg-[#98aad2e6] text-[#1e2749] w-full max-w-md rounded-3xl px-8 py-10 shadow-lg", children: _jsxs("form", { onSubmit: handleSubmit, children: [_jsx("h1", { className: "text-3xl font-semibold text-center mb-8 font-poppins", children: "Login" }), _jsxs("div", { className: "relative mb-6", children: [_jsx("input", { type: "text", placeholder: "Username", required: true, value: username, onChange: function (e) { return setUsername(e.target.value); }, className: "w-full rounded-full border-2 border-white/20 bg-transparent py-3 px-5 pr-12 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none" }), _jsx("i", { className: "bx bxs-user absolute top-3.5 right-4 text-lg text-[#1e2749]" })] }), _jsxs("div", { className: "relative mb-6", children: [_jsx("input", { type: "password", placeholder: "Password", required: true, value: password, onChange: function (e) { return setPassword(e.target.value); }, className: "w-full rounded-full border-2 border-white/20 bg-transparent py-3 px-5 pr-12 text-sm text-[#1e2749] placeholder:text-[#1e2749]/70 outline-none" }), _jsx("i", { className: "bx bxs-lock-alt absolute top-3.5 right-4 text-lg text-[#1e2749]" })] }), _jsx("div", { className: "flex items-center mb-6", children: _jsxs("label", { className: "flex items-center space-x-2 text-sm cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: rememberMe, onChange: function (e) { return setRememberMe(e.target.checked); }, className: "translate-y-[0.2rem]" }), _jsx("span", { children: "Remember me" })] }) }), _jsx("button", { type: "submit", className: "w-full h-12 rounded-full bg-[#faf9f6] font-semibold text-base hover:bg-[#e0e0dc] transition-colors duration-200", children: "Login" })] }) })] }));
};
export default LoginForm;
