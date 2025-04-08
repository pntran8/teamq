import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { Button } from './button.tsx';
import { Link } from "react-router-dom";
// @ts-ignore
var ButtonBannerButton = function (_a) {
    var text = _a.text, href = _a.href;
    return (_jsx("div", { children: _jsx(Link, { to: href, children: _jsx(Button, { className: "text-highlight border-none", variant: "outline", children: _jsx("b", { children: text }) }) }) }));
};
export default ButtonBannerButton;
