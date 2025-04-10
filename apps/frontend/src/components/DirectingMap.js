import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleMap, DirectionsService, DirectionsRenderer, TransitLayer } from '@react-google-maps/api';
var CarIcon = function () { return ( // commutes-driving-icon from Google Maps
_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "currentColor", className: "w-6 h-6", children: [_jsx("path", { d: "M0 0h24v24H0V0z", fill: "none" }), _jsx("path", { d: "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-5h14v5z" }), _jsx("circle", { cx: "7.5", cy: "14.5", r: "1.5" }), _jsx("circle", { cx: "16.5", cy: "14.5", r: "1.5" })] })); };
var TransitIcon = function () { return ( // commutes-transit-icon from Google Maps
_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "currentColor", className: "w-6 h-6", children: [_jsx("path", { d: "M0 0h24v24H0V0z", fill: "none" }), _jsx("path", { d: "M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h12v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zm5.66 3H6.43c.61-.52 2.06-1 5.57-1 3.71 0 5.12.46 5.66 1zM11 7v3H6V7h5zm2 0h5v3h-5V7zm3.5 10h-9c-.83 0-1.5-.67-1.5-1.5V12h12v3.5c0 .83-.67 1.5-1.5 1.5z" }), _jsx("circle", { cx: "8.5", cy: "14.5", r: "1.5" }), _jsx("circle", { cx: "15.5", cy: "14.5", r: "1.5" })] })); };
var DirectingMap = function (_a) {
    var origin = _a.origin, destination = _a.destination, parkingLotWaypoint = _a.parkingLotWaypoint, isLoaded = _a.isLoaded;
    var _b = useState(null), directionsResponse = _b[0], setDirectionsResponse = _b[1];
    var _c = useState(null), directionsError = _c[0], setDirectionsError = _c[1];
    var _d = useState("DRIVING"), travelMode = _d[0], setTravelMode = _d[1];
    var mapRef = useRef(null);
    var lastRequestRef = useRef(null);
    var requestInProgressRef = useRef(false);
    var requestTimeoutRef = useRef(null);
    var directionsRendererOptions = useMemo(function () {
        return {
            preserveViewport: true,
            suppressMarkers: false
        };
    }, []);
    var onLoad = useCallback(function (map) {
        mapRef.current = map;
        map.setCenter(destination);
        map.setZoom(17);
    }, [destination]);
    var onUnmount = useCallback(function () {
        mapRef.current = null;
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }
    }, []);
    var waypoints = useMemo(function () {
        if (travelMode === 'DRIVING') {
            return [{ location: parkingLotWaypoint, stopover: true }];
        }
        return [];
    }, [travelMode, parkingLotWaypoint]);
    var shouldFetchDirections = useCallback(function () {
        if (!origin)
            return false;
        if (requestInProgressRef.current)
            return false;
        var lastRequest = lastRequestRef.current;
        if (!lastRequest)
            return true;
        var currentWaypointsString = JSON.stringify(waypoints);
        var lastWaypointsString = JSON.stringify(lastRequest.waypoints || []);
        return lastRequest.origin !== origin ||
            lastRequest.travelMode !== travelMode ||
            lastRequest.destination.lat !== destination.lat ||
            lastRequest.destination.lng !== destination.lng ||
            currentWaypointsString !== lastWaypointsString;
    }, [origin, destination, travelMode, waypoints]);
    useEffect(function () {
        if (origin && shouldFetchDirections()) {
            setDirectionsError(null);
            requestInProgressRef.current = true;
            if (requestTimeoutRef.current) {
                window.clearTimeout(requestTimeoutRef.current);
            }
            requestTimeoutRef.current = window.setTimeout(function () {
                requestInProgressRef.current = false;
            }, 10000);
        }
    }, [origin, shouldFetchDirections]);
    var directionsCallback = function (response, status) {
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }
        requestInProgressRef.current = false;
        if (status === 'OK' && response) {
            setDirectionsResponse(response);
            setDirectionsError(null);
            if (origin) {
                lastRequestRef.current = {
                    origin: origin,
                    destination: destination,
                    travelMode: travelMode,
                    waypoints: waypoints
                };
            }
        }
        else {
            console.error("Error fetching directions ".concat(status), response);
            setDirectionsResponse(null);
            switch (status) {
                case google.maps.DirectionsStatus.ZERO_RESULTS:
                    setDirectionsError("Could not find directions for the selected route.");
                    break;
                case google.maps.DirectionsStatus.NOT_FOUND:
                    setDirectionsError("Could not geocode the origin or destination address.");
                    break;
                case google.maps.DirectionsStatus.REQUEST_DENIED:
                    setDirectionsError("Directions request was denied. Check API key and permissions.");
                    break;
                case google.maps.DirectionsStatus.OVER_QUERY_LIMIT:
                    setDirectionsError("Application has sent too many requests. Please try again later.");
                    break;
                default:
                    setDirectionsError("An unknown error occurred while fetching directions.");
            }
        }
    };
    return (_jsxs("div", { className: "w-full h-full relative", children: [directionsError && (_jsxs("div", { className: "absolute top-2 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-10 shadow-md", children: [_jsx("strong", { className: "font-bold", children: "Error: " }), _jsx("span", { className: "block sm:inline", children: directionsError })] })), _jsxs(GoogleMap, { onLoad: onLoad, onUnmount: onUnmount, mapContainerStyle: { width: '100%', height: '100%' }, options: {
                    mapTypeId: 'roadmap',
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                    draggable: true,
                    gestureHandling: 'cooperative'
                }, children: [travelMode === 'TRANSIT' && _jsx(TransitLayer, {}), _jsxs("div", { className: "absolute top-2 left-2 z-10 flex bg-white p-1 rounded-md shadow divide-x divide-gray-300", children: [_jsx("button", { title: "Driving", onClick: function () { return setTravelMode("DRIVING"); }, className: "p-2 ".concat(travelMode === "DRIVING" ? 'bg-blue-100' : 'hover:bg-gray-100'), children: _jsx(CarIcon, {}) }), _jsx("button", { title: "Transit", onClick: function () { return setTravelMode("TRANSIT"); }, className: "p-2 ".concat(travelMode === "TRANSIT" ? 'bg-blue-100' : 'hover:bg-gray-100'), children: _jsx(TransitIcon, {}) })] }), origin && destination && shouldFetchDirections() && (_jsx(DirectionsService, { options: {
                            destination: destination,
                            origin: origin,
                            travelMode: travelMode,
                            waypoints: waypoints,
                            optimizeWaypoints: travelMode === 'DRIVING'
                        }, callback: directionsCallback })), directionsResponse && (_jsx(DirectionsRenderer, { directions: directionsResponse, options: directionsRendererOptions }))] })] }));
};
export default DirectingMap;
