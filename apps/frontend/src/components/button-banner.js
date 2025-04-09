import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import ButtonBannerButton from "./button-banner-button.tsx";
import { adminState } from "./IsAdmin.ts";
var ButtonBanner = function () {
    return (_jsxs("div", { className: "bg-other-dark flex flex-row h-1/2", children: [_jsx("div", { className: "flex justify-center items-center w-1/6 hover:bg-other-mid", children: _jsx(ButtonBannerButton, { href: "/", text: "Home" }) }), _jsx("div", { className: "flex justify-center items-center w-1/6 hover:bg-other-mid", children: _jsx(ButtonBannerButton, { href: "/directory", text: "Directory" }) }), _jsx("div", { className: "flex justify-center items-center w-1/6 hover:bg-other-mid", children: _jsx(ButtonBannerButton, { href: "", text: "Appointments" }) }), _jsx("div", { className: "flex justify-center items-center w-1/6 hover:bg-other-mid", children: _jsx(ButtonBannerButton, { href: "/ContactUs", text: "Contact Us" }) }), adminState.isAdmin && (_jsx("div", { className: "flex justify-center items-center w-1/6 hover:bg-other-mid", children: _jsx(ButtonBannerButton, { href: "/AdminPage", text: "Admin Page" }) })), _jsx("div", { className: "flex justify-center items-center w-1/6" }), _jsx("div", { className: "flex justify-center items-center w-1/6" })] }));
};
export default ButtonBanner;
