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
import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';
import RequestFilter from '../components/RequestFilter';
var RequestDashboard = function () {
    var _a = useState([]), requests = _a[0], setRequests = _a[1];
    var _b = useState(false), showForm = _b[0], setShowForm = _b[1];
    var _c = useState({
        id: 0,
        name: '',
        status: 'pending',
        device: '',
        language: '',
        serviceRequestType: '',
        date: '',
        assignedTo: ''
    }), newRequest = _c[0], setNewRequest = _c[1];
    var _d = useState({
        status: '',
        assignedTo: '',
        startDate: '',
        endDate: '',
        serviceRequestType: ''
    }), filters = _d[0], setFilters = _d[1];
    var fetchRequests = function () {
        var savedRequests = JSON.parse(localStorage.getItem('requests') || '[]');
        setRequests(savedRequests);
    };
    var handleCreateRequest = function () {
        setShowForm(true);
    };
    var handleSubmitForm = function (e) {
        e.preventDefault();
        var updatedRequests = __spreadArray(__spreadArray([], requests, true), [newRequest], false);
        localStorage.setItem('requests', JSON.stringify(updatedRequests));
        setRequests(updatedRequests);
        setShowForm(false);
    };
    var handleInputChange = function (e) {
        var _a;
        setNewRequest(__assign(__assign({}, newRequest), (_a = {}, _a[e.target.name] = e.target.value, _a)));
    };
    var handleFilterChange = function (e) {
        var _a;
        setFilters(__assign(__assign({}, filters), (_a = {}, _a[e.target.name] = e.target.value, _a)));
    };
    useEffect(function () {
        fetchRequests();
    }, []);
    return (_jsxs("div", { className: "min-h-screen p-6 bg-[#f4f5f7]", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h1", { className: "text-3xl font-semibold text-[#1A3C7E]", children: "Request Dashboard" }), _jsx("button", { onClick: handleCreateRequest, className: "px-4 py-2 bg-[#1A3C7E] text-white rounded-md hover:bg-[#35408f] transition", children: "Create New Request" })] }), _jsx(RequestFilter, { filters: filters, handleFilterChange: handleFilterChange }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: requests.map(function (request) { return (_jsx(RequestCard, { request: request }, request.id)); }) }), showForm && (_jsx(RequestForm, { newRequest: newRequest, handleInputChange: handleInputChange, handleSubmitForm: handleSubmitForm }))] }));
};
export default RequestDashboard;
