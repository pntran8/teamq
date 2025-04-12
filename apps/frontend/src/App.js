var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import DirectoryPage from './routes/directory-page';
import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx';
import SubmittedRequests from './routes/SubmittedRequest.tsx';
import LoginForm from './routes/LoginForm.tsx';
import InterpreterRequestForm from './routes/InterpreterRequestForm.tsx';
import SubmittedInterpreterRequests from './routes/SubmittedInterpreterRequests.tsx';
import AdminPage from './routes/AdminPage.tsx';
import ContactUs from './routes/ContactUs.tsx';
import ServiceRequestsPage from './routes/ServiceRequestsPage.tsx';
import { adminState } from "./components/IsAdmin.ts";
import RequestDashboard from "./routes/RequestDashboard.tsx";
var App = function () {
    var _a = useState([]), submittedData = _a[0], setSubmittedData = _a[1];
    var _b = useState([]), interpreterData = _b[0], setInterpreterData = _b[1];
    if (adminState.isAdmin === true) {
        adminState.isAdmin = true;
    }
    else {
        adminState.isAdmin = false;
    }
    var handleFormSubmit = function (data) {
        setSubmittedData(function (prevData) { return __spreadArray(__spreadArray([], prevData, true), [data], false); });
    };
    var handleInterpreterSubmit = function (data) {
        //For saving data to database
        fetch("http://localhost:3001/api/interpreter", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        })
            .then(function (response) { return response.json(); })
            .then(function (formInfo) {
            console.log("Interpreter request submitted successfully:", formInfo);
            //For fetching data from database for display
            return fetch("http://localhost:3001/api/interpreter", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            });
        })
            .then(function (response) { return response.json(); })
            .then(function (fetchedRequests) {
            console.log("Interpreter requests fetched successfully:", fetchedRequests);
            setInterpreterData(fetchedRequests);
        })
            .catch(function (error) {
            console.error("Error with request:", error);
        });
    };
    return (_jsx(Router, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(HomePage, {}) }), _jsx(Route, { path: "/directory", element: _jsx(DirectoryPage, {}) }), _jsx(Route, { path: "/AdminPage", element: _jsx(AdminPage, {}) }), _jsx(Route, { path: "/request-device", element: _jsx(MedicalDeviceRequestForm, { onSubmit: handleFormSubmit }) }), _jsx(Route, { path: "/submissions", element: _jsx(SubmittedRequests, { data: submittedData }) }), _jsx(Route, { path: "/login", element: _jsx(LoginForm, {}) }), _jsx(Route, { path: "/interpreter-request", element: _jsx(InterpreterRequestForm, { onSubmit: handleInterpreterSubmit }) }), _jsx(Route, { path: "/interpreter-submissions", element: _jsx(SubmittedInterpreterRequests, {}) }), _jsx(Route, { path: "/service-requests", element: _jsx(ServiceRequestsPage, {}) }), _jsx(Route, { path: "/ContactUs", element: _jsx(ContactUs, {}) }), _jsx(Route, { path: "/dashboard", element: _jsx(RequestDashboard, {}) })] }) }));
};
export default App;
