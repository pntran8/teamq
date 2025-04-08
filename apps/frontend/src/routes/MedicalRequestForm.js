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
import bgImage from '../../public/hospitalblurry.jpg';
var MedicalDeviceRequestForm = function (_a) {
    var onSubmit = _a.onSubmit;
    var _b = useState({
        name: '',
        email: '',
        device: '',
        quantity: '',
        reason: '',
        dateTime: '',
        roomLocation: ''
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
            device: '',
            quantity: '',
            reason: '',
            dateTime: '',
            roomLocation: ''
        });
        navigate('/submissions');
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-cover bg-center", style: { backgroundImage: "url(".concat(bgImage, ")") }, children: _jsxs("div", { className: "w-full max-w-lg p-6 bg-[#98aad2] bg-opacity-90 rounded-xl text-center shadow-md", children: [_jsx("h2", { className: "text-[#1e2749] text-2xl font-bold mb-4", children: "Medical Device Request Form" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-3", children: [_jsx("input", { type: "text", name: "name", value: formData.name, onChange: handleChange, placeholder: "Name", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("input", { type: "email", name: "email", value: formData.email, onChange: handleChange, placeholder: "Email", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("input", { type: "text", name: "device", value: formData.device, onChange: handleChange, placeholder: "Device Name", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("input", { type: "number", name: "quantity", value: formData.quantity, onChange: handleChange, placeholder: "Quantity", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("textarea", { name: "reason", value: formData.reason, onChange: handleChange, placeholder: "Reason for Request", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm resize-none h-16 overflow-y-auto" }), _jsx("input", { type: "datetime-local", name: "dateTime", value: formData.dateTime, onChange: handleChange, required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("input", { type: "text", name: "roomLocation", value: formData.roomLocation, onChange: handleChange, placeholder: "Room Location", required: true, className: "w-full p-2 border border-white/20 rounded-md text-sm" }), _jsx("button", { type: "submit", className: "w-full mt-2 py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors", children: "Submit" })] }), _jsxs("div", { className: "flex flex-col gap-3 mt-4", children: [_jsx("a", { href: "/", className: "block w-full text-center py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors", children: "Back to Home" }), _jsx("button", { onClick: function () { return navigate('/submissions'); }, className: "w-full py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors", children: "View Submitted Requests" })] })] }) }));
};
export default MedicalDeviceRequestForm;
