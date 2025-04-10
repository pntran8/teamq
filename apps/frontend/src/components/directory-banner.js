import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { Button } from './button.tsx';
import { Link } from "react-router-dom";
var DirectoryBanner = function () {
    return (_jsx("div", { children: _jsx("div", { className: "bg-other-dark text-left text-other-light w-full h-1/4", children: _jsx(Link, { to: "/", children: _jsx(Button, { className: "text-highlight border-solid border-2 border-other-primary", variant: "outline", children: _jsx("b", { children: "Back" }) }) }) }) }));
};
export default DirectoryBanner;
