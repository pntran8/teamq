import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React from 'react';
import DirectingMap from "../components/DirectingMap.tsx";
import AddressInputBox from "../components/AddressInputBox.tsx";
import { useJsApiLoader } from '@react-google-maps/api';
var libraries = ['marker', 'places'];
var GoogleMapContainer = function (_a) {
    var apiKey = _a.apiKey, originAddress = _a.originAddress, finalDestination = _a.finalDestination, parkingLotCoords = _a.parkingLotCoords, handleAddressSubmit = _a.handleAddressSubmit;
    var _b = useJsApiLoader({
        googleMapsApiKey: apiKey,
        libraries: libraries
    }), isLoaded = _b.isLoaded, loadError = _b.loadError;
    if (loadError) {
        console.error("Error loading Google Maps script with fetched key:", loadError);
        return (_jsxs("div", { className: "p-4 bg-red-100 border border-red-400 text-red-700 rounded", children: [_jsx("strong", { className: "font-bold", children: "Error: " }), _jsx("span", { children: "Failed to load Google Maps. Please check your internet connection and try again." })] }));
    }
    if (!isLoaded) {
        return (_jsx("div", { className: "p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded", children: "Loading Google Maps..." }));
    }
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-full", children: _jsx(AddressInputBox, { onSubmit: handleAddressSubmit, isLoaded: isLoaded }) }), _jsx("div", { className: "h-[calc(100vh-200px)] w-full p-5", children: _jsx(DirectingMap, { origin: originAddress, destination: finalDestination, parkingLotWaypoint: parkingLotCoords, isLoaded: isLoaded }) })] }));
};
export default GoogleMapContainer;
