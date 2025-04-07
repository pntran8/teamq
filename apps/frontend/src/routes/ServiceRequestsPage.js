import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import bgImage from '../../public/hospitalblurry.jpg';
import axios from 'axios';
import './ServiceRequestsPage.css';
var ServiceRequestsPage = function () {
    var _a = useState([]), requests = _a[0], setRequests = _a[1];
    var navigate = useNavigate();
    useEffect(function () {
        axios.get('/api/service-requests') // replace with your actual backend route
            .then(function (res) { return setRequests(res.data); })
            .catch(function (err) { return console.error('Failed to fetch requests:', err); });
    }, []);
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-cover bg-center px-4", style: { backgroundImage: "url(".concat(bgImage, ")") }, children: _jsxs("div", { className: "w-full max-w-md p-8 bg-[#98aad2] bg-opacity-90 rounded-xl shadow-lg text-center", children: [_jsx("h2", { className: "text-[#1e2749] text-2xl font-bold mb-6", children: "All Service Requests" }), requests.length === 0 ? (_jsx("p", { className: "text-white", children: "No service requests available." })) : (_jsx("div", { className: "space-y-4 text-left", children: requests.map(function (req) { return (_jsxs("div", { className: "bg-white rounded-lg p-4 shadow-md text-[#1e2749]", children: [_jsxs("p", { children: [_jsx("strong", { children: "ID:" }), " ", req.id] }), _jsxs("p", { children: [_jsx("strong", { children: "Name:" }), " ", req.name] }), _jsxs("p", { children: [_jsx("strong", { children: "Service Type:" }), " ", req.serviceType] }), _jsxs("p", { children: [_jsx("strong", { children: "Date:" }), " ", req.requestDate] }), _jsxs("p", { children: [_jsx("strong", { children: "Status:" }), " ", req.status] })] }, req.id)); }) })), _jsx("div", { className: "flex flex-col gap-3 mt-6", children: _jsx("a", { href: "/", className: "block w-full text-center py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors", children: "Back to Home" }) })] }) }));
};
export default ServiceRequestsPage;
