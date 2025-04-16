import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect, useCallback } from 'react';
var AddressInputBox = function (_a) {
    var onSubmit = _a.onSubmit, isLoaded = _a.isLoaded;
    var _b = useState(''), address = _b[0], setAddress = _b[1];
    var _c = useState(''), debouncedInput = _c[0], setDebouncedInput = _c[1];
    var inputRef = useRef(null);
    var autoCompleteRef = useRef(null);
    var debounceTimerRef = useRef(null);
    var initAutocomplete = useCallback(function () {
        if (window.google && inputRef.current) {
            autoCompleteRef.current = new window.google.maps.places.Autocomplete(inputRef.current, {
                types: ['address'],
                fields: ['formatted_address'],
            });
            autoCompleteRef.current.addListener("place_changed", function () {
                var _a;
                var place = (_a = autoCompleteRef.current) === null || _a === void 0 ? void 0 : _a.getPlace();
                if (place === null || place === void 0 ? void 0 : place.formatted_address) {
                    setAddress(place.formatted_address);
                }
            });
        }
    }, []);
    useEffect(function () {
        if (isLoaded && window.google && window.google.maps.places) {
            initAutocomplete();
        }
        return function () {
            if (autoCompleteRef.current) {
                window.google.maps.event.clearInstanceListeners(autoCompleteRef.current);
            }
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [isLoaded, initAutocomplete]);
    var handleInputChange = function (e) {
        var newValue = e.target.value;
        setAddress(newValue);
        if (debounceTimerRef.current) {
            window.clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(function () {
            setDebouncedInput(newValue);
        }, 500);
    };
    var handleSubmit = function (event) {
        event.preventDefault();
        if (address.trim()) {
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
            onSubmit(address);
        }
    };
    return (_jsx("div", { className: "w-full p-5", children: _jsxs("form", { className: "flex justify-center items-center min-w-3/4 space-x-3", onSubmit: handleSubmit, children: [_jsx("input", { ref: inputRef, type: "text", name: "address", placeholder: "Address", required: true, value: address, onChange: handleInputChange, className: "w-64 h-9 border border-white/20 rounded-md text-sm p-2 bg-white text-black", disabled: !isLoaded }), _jsx("button", { type: "submit", className: "w-1/8 h-full bg-other-dark p-1 text-other-light text-sm rounded-md hover:bg-other-mid transition-colors", disabled: !isLoaded, children: "Submit" })] }) }));
};
export default AddressInputBox;
