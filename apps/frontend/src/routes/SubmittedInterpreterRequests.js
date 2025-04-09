var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';
var SubmittedInterpreterRequests = function () {
    var navigate = useNavigate();
    var _a = useState([]), interpreterRequests = _a[0], setInterpreterRequests = _a[1];
    var _b = useState([]), employees = _b[0], setEmployees = _b[1];
    var handleBack = function () {
        navigate('/service-requests');
    };
    useEffect(function () {
        // gets both interpreter requests and employee list
        var fetchData = function () { return __awaiter(void 0, void 0, void 0, function () {
            var _a, interpreterRes, employeeRes, interpreterData, employeeData, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, Promise.all([
                                fetch("http://localhost:3001/api/interpreter"),
                                fetch("http://localhost:3001/api/employee")
                            ])];
                    case 1:
                        _a = _b.sent(), interpreterRes = _a[0], employeeRes = _a[1];
                        return [4 /*yield*/, interpreterRes.json()];
                    case 2:
                        interpreterData = _b.sent();
                        return [4 /*yield*/, employeeRes.json()];
                    case 3:
                        employeeData = _b.sent();
                        //console.log(employeeData);
                        console.log(interpreterData);
                        setInterpreterRequests(interpreterData);
                        setEmployees(employeeData);
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _b.sent();
                        console.error("Error fetching data:", error_1);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        }); };
        fetchData();
    }, []);
    //Gets employees name from database
    var getEmpName = function (eid) {
        var _a;
        console.log("Looking for eid:", eid);
        console.log("Available employees:", employees);
        console.log("eid type:", typeof eid);
        console.log("emp.eid type:", typeof ((_a = employees[0]) === null || _a === void 0 ? void 0 : _a.eid));
        var match = employees.find(function (emp) { return emp.eid === eid; });
        return match ? match.name : "Unknown";
    };
    return (_jsx("div", { className: "medDevRequest", children: _jsxs("div", { className: "submitted-requests-container", children: [_jsx("h2", { children: "Submitted Interpreter Requests" }), _jsx("button", { onClick: handleBack, className: "back-button", children: "Back to form" }), _jsx("div", { className: "scrollable-request-list", children: interpreterRequests.length === 0 ? (_jsx("div", { className: "no-requests-message", children: _jsx("p", { children: "No requests submitted yet." }) })) : (interpreterRequests.map(function (entry, index) { return (_jsxs("div", { className: "request-entry", children: [_jsxs("p", { children: [_jsx("strong", { children: "Name:" }), " ", getEmpName(entry.employeeID)] }), _jsxs("p", { children: [_jsx("strong", { children: "Email:" }), " ", entry.email] }), _jsxs("p", { children: [_jsx("strong", { children: "Language:" }), " ", entry.language] }), _jsxs("p", { children: [_jsx("strong", { children: "Date & Time:" }), " ", new Date(entry.date).toLocaleString()] }), _jsxs("p", { children: [_jsx("strong", { children: "Room Location:" }), " ", entry.room] }), _jsx("hr", {})] }, index)); })) })] }) }));
};
export default SubmittedInterpreterRequests;
