import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DirectoryTabs from '../components/DirectoryTabs.tsx';
import GoogleMapContainer from "../components/GoogleMapContainer.tsx";
import HomePageHeader from "../components/home-page-header.tsx";
import { DirectoryCombobox } from "../components/directory-combobox.tsx";
var parkingLotCoords = {
    lat: 42.092252294892354,
    lng: -71.26653115057346,
};
var leftEntranceCoords = {
    lat: 42.092344171652485,
    lng: -71.26666858943464,
};
var rightEntrance1Coords = {
    lat: 42.09247625381589,
    lng: -71.26643085933543,
};
var rightEntrance2Coords = {
    lat: 42.09261331915553,
    lng: -71.26545542350333,
};
var departmentDestinations = {
    wards: leftEntranceCoords,
    imaging: rightEntrance1Coords,
    urgent: rightEntrance1Coords,
    phlebotomy: rightEntrance1Coords,
    pharmacy: rightEntrance1Coords,
    specialty: rightEntrance2Coords,
};
var defaultDestination = leftEntranceCoords;
var DirectoryPage = function () {
    var _a = useState(null), originAddress = _a[0], setOriginAddress = _a[1];
    var _b = useState(null), apiKey = _b[0], setApiKey = _b[1];
    var _c = useState('idle'), loadingState = _c[0], setLoadingState = _c[1];
    var _d = useState(null), errorMessage = _d[0], setErrorMessage = _d[1];
    var _e = useState(''), selectedDepartment = _e[0], setSelectedDepartment = _e[1];
    useEffect(function () {
        var cachedData = localStorage.getItem('mapsApiKeyData');
        if (cachedData) {
            try {
                var _a = JSON.parse(cachedData), key = _a.key, timestamp = _a.timestamp;
                var oneHour = 60 * 60 * 1000;
                if (key && Date.now() - timestamp < oneHour) {
                    setApiKey(key);
                    setLoadingState('idle');
                    return;
                }
            }
            catch (e) {
                console.error('Error parsing cached API key:', e);
                setErrorMessage('Error reading cached map configuration. Fetching new configuration...');
            }
        }
        setLoadingState('fetching');
        fetch('/api/maps/key')
            .then(function (res) {
            if (!res.ok) {
                throw new Error("Server returned status ".concat(res.status, ". Please try again later."));
            }
            return res.json();
        })
            .then(function (data) {
            if (data.apiKey) {
                setApiKey(data.apiKey);
                setLoadingState('idle');
                setErrorMessage(null);
                localStorage.setItem('mapsApiKeyData', JSON.stringify({
                    key: data.apiKey,
                    timestamp: Date.now(),
                }));
            }
            else {
                throw new Error('Invalid response from server: API key not found');
            }
        })
            .catch(function (error) {
            console.error('Error fetching Google Maps API key:', error);
            setLoadingState('error');
            setErrorMessage(error.message || 'Failed to fetch map configuration. Please try again later.');
        });
    }, []);
    var handleAddressSubmit = useCallback(function (address) {
        if (address !== originAddress) {
            setOriginAddress(address);
        }
    }, [originAddress]);
    var handleDepartmentChange = useCallback(function (departmentValue) {
        setSelectedDepartment(departmentValue);
    }, []);
    var finalDestination = useMemo(function () {
        return departmentDestinations[selectedDepartment] || defaultDestination;
    }, [selectedDepartment]);
    var content;
    if (loadingState === 'fetching') {
        content = (_jsx("div", { className: "p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded", children: errorMessage || 'Fetching map configuration...' }));
    }
    else if (loadingState === 'error') {
        content = (_jsxs("div", { className: "p-4 bg-red-100 border border-red-400 text-red-700 rounded", children: [_jsx("strong", { className: "font-bold", children: "Error: " }), _jsx("span", { children: errorMessage || 'Failed to load map configuration. Please check backend logs.' })] }));
    }
    else if (!apiKey) {
        content = (_jsxs("div", { className: "p-4 bg-red-100 border border-red-400 text-red-700 rounded", children: [_jsx("strong", { className: "font-bold", children: "Error: " }), _jsx("span", { children: "Map API Key not available. Please contact support if this issue persists." })] }));
    }
    else {
        content = (_jsx("div", { className: "flex flex-col items-center w-full", children: _jsx(GoogleMapContainer, { apiKey: apiKey, originAddress: originAddress, finalDestination: finalDestination, parkingLotCoords: parkingLotCoords, handleAddressSubmit: handleAddressSubmit }) }));
    }
    return (_jsxs("div", { className: "bg-other-primary", children: [_jsx(HomePageHeader, {}), _jsxs("div", { className: "flex flex-row items-top w-full h-full", children: [_jsx("div", { className: "flex items-start", children: _jsx(DirectoryCombobox, { onDepartmentChange: handleDepartmentChange }) }), _jsx("div", { className: "w-4/5", children: _jsx(DirectoryTabs, { toHospital: content }) })] })] }));
};
export default DirectoryPage;
