import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx";
var DirectoryTabs = function (_a) {
    var toHospital = _a.toHospital;
    return (_jsx("div", { className: "bg-other-dark", children: _jsxs(Tabs, { defaultValue: "toParking", className: "w-full", children: [_jsxs(TabsList, { className: "flex w-full bg-other-dark text-other-light", children: [_jsx(TabsTrigger, { value: "toParking", className: "w-1/2 h-full border-2 border-other-primary hover:bg-other-mid", children: "Go To Hospital" }), _jsx(TabsTrigger, { value: "toRoom", className: "w-1/2 h-full border-2 border-other-primary hover:bg-other-mid", children: "Go To Department" })] }), _jsx(TabsContent, { value: "toParking", children: _jsx("div", { className: "bg-other-primary flex-col justify-center items-center min-h-screen", children: toHospital }) }), _jsx(TabsContent, { value: "toRoom", children: _jsx("div", { className: "bg-other-primary flex-col justify-center items-center min-h-screen", children: _jsx("div", { className: "w-full h-full flex flex-col items-center" }) }) })] }) }));
};
export default DirectoryTabs;
