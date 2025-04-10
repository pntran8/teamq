var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './InterpreterRequestForm.css';
var InterpreterRequestForm = function (_a) {
    var onSubmit = _a.onSubmit;
    var _b = useState({
        name: '',
        email: '',
        language: '',
        otherLanguage: '',
        room: '',
        date: '', // initialize dateTime field
        employeeID: "1" //needs to be set by finding out who is logged in later on ahhhh
    }), formData = _b[0], setFormData = _b[1];
    var navigate = useNavigate();
    var handleChange = function (e) {
        var _a;
        setFormData(__assign(__assign({}, formData), (_a = {}, _a[e.target.name] = e.target.value, _a)));
    };
    var handleSubmit = function (e) {
        e.preventDefault();
        onSubmit(formData);
        setFormData({
            name: '',
            email: '',
            language: '',
            otherLanguage: '',
            room: '',
            date: '', // Resetting dateTime after submission
            employeeID: "1"
        });
        navigate('/interpreter-submissions');
    };
    return (_jsx("div", { className: "medDevRequest", style: { backgroundImage: 'url(../../hospitalblurry.jpg)' }, children: _jsxs("div", { className: "form-container", children: [_jsx("h2", { children: "Interpreter Request Form" }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsx("input", { type: "text", name: "name", value: formData.name, onChange: handleChange, placeholder: "Name", required: true }), _jsx("input", { type: "email", name: "email", value: formData.email, onChange: handleChange, placeholder: "Email", required: true }), _jsxs("select", { name: "language", value: formData.language, onChange: handleChange, required: true, children: [_jsx("option", { value: "", children: "Select Language" }), _jsx("option", { value: "Spanish", children: "Spanish" }), _jsx("option", { value: "Portuguese", children: "Portuguese" }), _jsx("option", { value: "Chinese", children: "Chinese" }), _jsx("option", { value: "Haitian Creole", children: "Haitian Creole" }), _jsx("option", { value: "Vietnamese", children: "Vietnamese" }), _jsx("option", { value: "Other", children: "Other" })] }), formData.language === 'Other' && (_jsx("input", { type: "text", name: "otherLanguage", value: formData.otherLanguage, onChange: handleChange, placeholder: "Enter other language", required: true })), _jsx("input", { type: "datetime-local", name: "date" // Added dateTime input above room location
                            , value: formData.date, onChange: handleChange, required: true }), _jsx("input", { type: "text", name: "room", value: formData.room, onChange: handleChange, placeholder: "Room Location", required: true }), _jsx("input", { type: "hidden", name: "employeeId", value: formData.employeeID }), _jsx("button", { type: "submit", className: "submit-button", children: "Submit" })] }), _jsxs("div", { className: "button-container", children: [_jsx("a", { href: "/service-requests", className: "button", children: "Back to Service Requests" }), _jsx("button", { onClick: function () { return navigate('/interpreter-submissions'); }, className: "button", children: "View Submitted Interpreter Requests" })] })] }) }));
};
export default InterpreterRequestForm;
