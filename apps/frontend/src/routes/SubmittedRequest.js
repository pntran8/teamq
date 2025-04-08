import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useNavigate } from 'react-router-dom';
var SubmittedRequests = function (_a) {
    var data = _a.data;
    var navigate = useNavigate();
    var handleBack = function () {
        navigate(-1);
    };
    return (_jsx("div", { className: "min-h-screen bg-cover bg-center bg-fixed flex justify-center items-center", style: { backgroundImage: 'url(../../public/hospitalblurry.jpg)' }, children: _jsxs("div", { className: "max-w-md p-5 bg-[#98aad2] rounded-lg text-center w-full mx-auto", children: [_jsx("h2", { className: "text-2xl font-bold text-[#1e2749] mb-4", children: "Submitted Requests" }), _jsx("button", { onClick: handleBack, className: "w-full p-2 bg-[#1e2749] text-white text-sm rounded-lg cursor-pointer hover:bg-[#35408f] transition-colors mb-4", children: "Back to form" }), data.length === 0 ? (_jsx("p", { className: "text-[#2c3e50]", children: "No requests submitted yet." })) : (data.map(function (entry, index) { return (_jsxs("div", { className: "bg-white p-4 mb-4 rounded-lg shadow-md", children: [_jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Name:" }), " ", entry.name] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Email:" }), " ", entry.email] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Device:" }), " ", entry.device] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Quantity:" }), " ", entry.quantity] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Reason:" }), " ", entry.reason] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Date & Time:" }), " ", new Date(entry.dateTime).toLocaleString()] }), _jsxs("p", { className: "text-sm text-[#2c3e50]", children: [_jsx("strong", { children: "Room Location:" }), " ", entry.roomLocation] }), _jsx("hr", { className: "my-2 border-gray-300" })] }, index)); }))] }) }));
};
export default SubmittedRequests;
