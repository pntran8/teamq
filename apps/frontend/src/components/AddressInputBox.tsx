import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AddressInputBoxProps {
    onSubmit: (address: string) => void;
    isLoaded: boolean;
    addressValue: string;
    onAddressChange: (newAddress: string) => void;
}

import PlacesAutocomplete, {
    geocodeByAddress,
    getLatLng,
} from "react-places-autocomplete";

const AddressInputBox: React.FC<AddressInputBoxProps> = ({ onSubmit, isLoaded, addressValue, onAddressChange }) => {
    const [debouncedInput, setDebouncedInput] = useState(addressValue);
    const inputRef = useRef<HTMLInputElement>(null);
    //const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const placeAutocomplete = new google.maps.places.PlaceAutocompleteElement();

    const debounceTimerRef = useRef<number | null>(null);

    const initAutocomplete = useCallback(() => {
        if (typeof onAddressChange !== 'function') {
            console.error("AddressInputBox: onAddressChange prop is not a function during initAutocomplete!");
            return;
        }

        if (window.google && inputRef.current) {
            /*autoCompleteRef.current = new window.google.maps.places.PlaceAutocompleteElement(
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
            });*/
            const selectedPlaceTitle = document.createElement('p');
            selectedPlaceTitle.textContent = '';
            document.body.appendChild(selectedPlaceTitle);

            const selectedPlaceInfo = document.createElement('pre');
            selectedPlaceInfo.textContent = '';
            document.body.appendChild(selectedPlaceInfo);

            placeAutocomplete.addEventListener('gmp-select', async ({ placePrediction }) => {
                const place = placePrediction.toPlace();
                await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] });
                selectedPlaceTitle.textContent = 'Selected Place:';
                selectedPlaceInfo.textContent = JSON.stringify(
                    place.toJSON(), /* replacer / null, / space */ 2);
            });
        }
    }, [onAddressChange]);

    useEffect(() => {
        if (isLoaded && window.google && window.google.maps.places) {
            initAutocomplete();
        }

        return () => {
            if (placeAutocomplete.current) {
                if (window.google && window.google.maps && window.google.maps.event) {
                    window.google.maps.event.clearInstanceListeners(placeAutocomplete.current);
                }
            }
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [isLoaded, initAutocomplete]);

    useEffect(() => {
        if (inputRef.current && inputRef.current.value !== addressValue) {
            inputRef.current.value = addressValue;
        }
        setDebouncedInput(addressValue);
    }, [addressValue]);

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

    return (
        <div className="w-auto p-4">
            <form className="relative w-auto max-w-[800px] mx-auto gap-2" onSubmit={handleSubmit}>
                    <input
                        ref={inputRef}
                        type="text"
                        name="address"
                        placeholder="Address"
                        required
                        value={addressValue}
                        onChange={handleInputChange}
                        className="w-auto h-9 border border-gray-300 rounded-md text-sm p-2 bg-white text-black shadow-sm focus:ring-[#669295] focus:border-[#669295]"
                        disabled={!isLoaded}
                    />
                    <button
                        type="submit"
                        className="absolute top-0 right-0 h-9 bg-[#669295] hover:bg-[#D0E2E6] text-white text-sm font-medium px-3 rounded-r-md transition-colors"
                        disabled={!isLoaded || !addressValue || !addressValue.trim()}
                    >
                        Submit
                    </button>
                </form>
        </div>
    );
};

export default AddressInputBox;