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
        roomLocation: '',
        dateTime: '', // Initializing dateTime field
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
            roomLocation: '',
            dateTime: '', // Resetting dateTime after submission
        });
        navigate('/interpreter-submissions');
    };
    return (_jsx("body", { className: "medDevRequest", children: _jsxs("div", { className: "form-container", children: [_jsx("h2", { children: "Interpreter Request Form" }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsx("input", { type: "text", name: "name", value: formData.name, onChange: handleChange, placeholder: "Name", required: true }), _jsx("input", { type: "email", name: "email", value: formData.email, onChange: handleChange, placeholder: "Email", required: true }), _jsxs("select", { name: "language", value: formData.language, onChange: handleChange, required: true, children: [_jsx("option", { value: "", children: "Select Language" }), _jsx("option", { value: "Spanish", children: "Spanish" }), _jsx("option", { value: "Portuguese", children: "Portuguese" }), _jsx("option", { value: "Chinese", children: "Chinese" }), _jsx("option", { value: "Haitian Creole", children: "Haitian Creole" }), _jsx("option", { value: "Vietnamese", children: "Vietnamese" }), _jsx("option", { value: "Other", children: "Other" })] }), formData.language === 'Other' && (_jsx("input", { type: "text", name: "otherLanguage", value: formData.otherLanguage, onChange: handleChange, placeholder: "Enter other language", required: true })), _jsx("input", { type: "datetime-local", name: "dateTime" // Added dateTime input above room location
                            , value: formData.dateTime, onChange: handleChange, required: true }), _jsx("input", { type: "text", name: "roomLocation", value: formData.roomLocation, onChange: handleChange, placeholder: "Room Location", required: true }), _jsx("button", { type: "submit", className: "submit-button", children: "Submit" })] }), _jsxs("div", { className: "button-container", children: [_jsx("a", { href: "/", className: "button", children: "Back to Home" }), _jsx("button", { onClick: function () { return navigate('/interpreter-submissions'); }, className: "button", children: "View Submitted Interpreter Requests" })] })] }) }));
};
export default InterpreterRequestForm;
