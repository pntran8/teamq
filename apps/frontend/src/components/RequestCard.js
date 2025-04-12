import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
var RequestCard = function (_a) {
    var request = _a.request;
    return (_jsxs("div", { className: "p-4 bg-white rounded-lg shadow-md mb-4", children: [_jsx("h3", { className: "text-xl font-semibold text-[#1A3C7E]", children: request.name }), _jsxs("p", { children: ["Status: ", request.status] }), _jsxs("p", { children: ["Device: ", request.device] }), _jsxs("p", { children: ["Language: ", request.language] }), _jsxs("p", { children: ["Service Type: ", request.serviceRequestType] }), _jsxs("p", { children: ["Date: ", request.date] }), _jsxs("p", { children: ["Assigned To: ", request.assignedTo] })] }));
};
export default RequestCard;
