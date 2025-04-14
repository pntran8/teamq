import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useNavigate } from 'react-router-dom';
import HomePageHeader from '../components/home-page-header';
import HomePageFooter from '../components/home-page-footer';
import { adminState } from '../components/IsAdmin.ts';
var HomePage = function () {
    var navigate = useNavigate();
    var handleGotoLogin = function () {
        navigate('/login');
    };
    var handleGotoDirectory = function () {
        navigate('/directory');
    };
    var handleGoToMedicalDevice = function () {
        navigate('/request-device');
    };
    var handleGoToInterpreterRequest = function () {
        navigate('/interpreter-request');
    };
    var handleGoToServiceRequests = function () {
        navigate('/service-requests');
    };
    var handleGoToContactUs = function () {
        navigate('/contact-us');
    };
    return (_jsxs("div", { className: "h-screen bg-gradient-to-r from-home-light to-home-dark flex flex-col relative", children: [_jsx("div", { children: _jsx(HomePageHeader, {}) }), _jsxs("div", { className: "relative w-full flex-grow pb-50 bg-gradient-to-r from-home-light to-home-dark", children: [_jsx("img", { className: "w-full", src: "../../HospitalBackDrop.png", alt: "Hospital Background" }), _jsx("div", { className: "text-center absolute top-[10vh] left-[5vw] text-home-light text-[2vw] resize font-bold", children: _jsxs("p", { children: ["Welcome to the Brigham and Women\u2019s", _jsx("br", {}), _jsx("span", { children: "Hospital Home Page." })] }) }), _jsxs("div", { className: "absolute bottom-0 -translate-y-1/10 flex justify-center w-full px-10 gap-10 pb-10 flex-wrap", children: [!adminState.isAdmin && (_jsxs("button", { className: "bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400", type: "button", onClick: handleGotoLogin, children: [_jsx("img", { className: "w-1/5 pb-5", src: "../../staff_login.png", alt: "Staff Login" }), _jsx("p", { children: "Staff Login" })] })), _jsxs("button", { className: "bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400", type: "button", onClick: handleGotoDirectory, children: [_jsx("img", { className: "w-1/5 pb-5", src: "../../public/building_dir.png", alt: "Building Directory" }), _jsx("p", { children: "Building Directory" })] }), _jsxs("button", { className: "bg-blue-50 flex flex-col justify-center items-center m-2 rounded-4xl w-1/5 py-10 text-center bg-opacity-75 hover:bg-gray-400", type: "button", onClick: handleGoToServiceRequests, children: [_jsx("img", { className: "w-1/5 pb-5", src: "../../public/interpreter.png", alt: "Interpreter Request" }), _jsx("p", { children: "Services Request" })] })] })] }), _jsx(HomePageFooter, {})] }));
};
export default HomePage;
