import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';
var SubmittedInterpreterRequests = function (_a) {
    var data = _a.data;
    var navigate = useNavigate();
    var handleBack = function () {
        navigate(-1);
    };
    return (_jsx("body", { className: "medDevRequest", children: _jsxs("div", { className: "submitted-requests-container", children: [_jsx("h2", { children: "Submitted Interpreter Requests" }), _jsx("button", { onClick: handleBack, className: "back-button", children: "Back to form" }), data.length === 0 ? (_jsx("p", { children: "No requests submitted yet." })) : (data.map(function (entry, index) { return (_jsxs("div", { className: "request-entry", children: [_jsxs("p", { children: [_jsx("strong", { children: "Name:" }), " ", entry.name] }), _jsxs("p", { children: [_jsx("strong", { children: "Email:" }), " ", entry.email] }), _jsxs("p", { children: [_jsx("strong", { children: "Language:" }), " ", entry.language === 'Other' ? entry.otherLanguage : entry.language] }), _jsxs("p", { children: [_jsx("strong", { children: "Date & Time:" }), " ", new Date(entry.dateTime).toLocaleString()] }), "  ", _jsxs("p", { children: [_jsx("strong", { children: "Room Location:" }), " ", entry.roomLocation] }), _jsx("hr", {})] }, index)); }))] }) }));
};
export default SubmittedInterpreterRequests;
