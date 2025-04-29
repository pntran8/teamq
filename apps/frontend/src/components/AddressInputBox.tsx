import React, { useState, useRef, useEffect, useCallback } from 'react';
import { LocationIcon } from './LocationIcon';
import {useSpeech} from "./SpeechContext"; // someone need to change this into a proper icon later. THis one looks ass

interface AddressInputBoxProps {
    onSubmit: (address: string) => void;
    isLoaded: boolean;
    addressValue: string;
    onAddressChange: (newAddress: string) => void;
    showFullAddress?: boolean;
    onCoordsObtained?: (coords: google.maps.LatLngLiteral) => void;
}

const AddressInputBox: React.FC<AddressInputBoxProps> = ({ onSubmit, isLoaded, addressValue, onAddressChange, showFullAddress = false, onCoordsObtained }) => {
    const [debouncedInput, setDebouncedInput] = useState(addressValue);
    const inputRef = useRef<HTMLInputElement>(null);
    const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const debounceTimerRef = useRef<number | null>(null);
    const { transcript } = useSpeech();


    const initAutocomplete = useCallback(() => {
        if (typeof onAddressChange !== 'function') {
            console.error("AddressInputBox: onAddressChange prop is not a function during initAutocomplete!");
            return;
        }

        if (window.google && inputRef.current) {
            autoCompleteRef.current = new window.google.maps.places.Autocomplete(
                inputRef.current,
                {
                    types: ['address'],
                    fields: ['formatted_address'],
                }
            );

            autoCompleteRef.current.addListener("place_changed", () => {
                const place = autoCompleteRef.current?.getPlace();
                if (place?.formatted_address) {
                    if (typeof onAddressChange === 'function') {
                        onAddressChange(place.formatted_address);
                    } else {
                        console.warn('onAddressChange became invalid in place_changed listener?');
                    }
                }
            });
        }
    }, [onAddressChange]);

    useEffect(() => {
        if (!isLoaded || autoCompleteRef.current || !inputRef.current) return;

        const intervalId = setInterval(() => {
            if (window.google?.maps?.places) {
                initAutocomplete();
                clearInterval(intervalId); // only call once
            }
        }, 100);

        return () => {
            clearInterval(intervalId); // clear on unmount
            console.log("after clear interval");
            if (autoCompleteRef.current && window.google?.maps?.event) {
                window.google.maps.event.clearInstanceListeners(autoCompleteRef.current);
            }

            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [isLoaded, initAutocomplete]);


    /*useEffect(() => {
        if (inputRef.current && inputRef.current.value !== addressValue) {
            inputRef.current.value = addressValue;
        }
        setDebouncedInput(addressValue);
    }, [addressValue]);*/

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        if (typeof onAddressChange === 'function') {
            onAddressChange(newValue);
        } else {
            console.warn('onAddressChange is not a function in handleInputChange');
        }

        if (debounceTimerRef.current) {
            window.clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = window.setTimeout(() => {
            setDebouncedInput(newValue);
        }, 300);
    };

    
    const handleGetCurrentLocation = useCallback(async () => {
        if (!navigator.geolocation) {
            console.error("Geolocation is not supported by this browser.");
            return;
        }
        if (!isLoaded) {
            console.error("Google Maps API not loaded yet.");
            return;
        }

        console.log("Requesting current location");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const latLng = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                console.log("Location obtained:", latLng);
                if (typeof onCoordsObtained === 'function') {
                    onCoordsObtained(latLng);
                }
                //if (showFullAddress && window.google?.maps?.Geocoder) {
                    const geocoder = new window.google.maps.Geocoder();
                    try {
                        const response = await geocoder.geocode({ location: latLng });
                        if (response.results && response.results[0]) {
                            const formattedAddress = response.results[0].formatted_address;
                            console.log("Reverse geocoded address:", formattedAddress);
                            if (typeof onAddressChange === 'function') {
                                onAddressChange(formattedAddress); 
                            }
                        } else {
                            console.warn("Reverse geocoding returned nothing.");
                        }
                    } catch (error) {
                        console.error("Error during reverse geocoding:", error);
                    }
                /*} else {
                    if (typeof onAddressChange === 'function') {
                        onAddressChange(formattedAddress);
                    }
                }*/
            },
            (error) => {
                console.error(`Geolocation error: ${error.message} (Code: ${error.code})`);
            },
            {
                enableHighAccuracy: true, 
                timeout: 10000, 
                maximumAge: 0 
            }
        );
    }, [isLoaded, onAddressChange, showFullAddress, onCoordsObtained]);


    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (addressValue && addressValue.trim()) {
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
            onSubmit(addressValue);
        }
    };

    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase().trim();
        console.log("Processing voice command:", normalized);

        if (normalized.startsWith("input address")) {
            const addressPart = normalized.replace("input address", "").trim();
            if (addressPart) {
                console.log("Voice command: Setting address to", addressPart);
                // Simulate a change event
                const fakeEvent = {
                    target: { value: addressPart }
                } as React.ChangeEvent<HTMLInputElement>;
                handleInputChange(fakeEvent);
            }
        } else if (normalized.includes("current location")) {
            handleGetCurrentLocation();
        }
    }, [transcript, handleInputChange]);

    return (
        <div className="w-auto p-4">
            <form className="relative w-auto max-w-[800px] mx-auto gap-2 flex items-center" onSubmit={handleSubmit}>
                <input
                    ref={inputRef}
                    type="text"
                    name="address"
                    placeholder="Address"
                    required
                    value={addressValue}
                    onChange={handleInputChange}
                    className="w-auto h-9 border border-gray-300 rounded-md text-sm px-3 py-1 mb-0 bg-white text-black shadow-sm focus:ring-[#669295] focus:border-[#669295]"
                    disabled={!isLoaded}
                />
                <button
                    type="button" 
                    onClick={handleGetCurrentLocation}
                    className="p-1.5 h-9 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    disabled={!isLoaded}
                    title="Use Current Location"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                    </svg>

                </button>
                <button
                    type="submit"
                    className="h-9 bg-[#669295] hover:bg-[#D0E2E6] text-white text-sm font-medium px-3 rounded-r-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!isLoaded || !addressValue || !addressValue.trim()}
                >
                    Submit
                </button>
            </form>
        </div>
    );
};

export default AddressInputBox;