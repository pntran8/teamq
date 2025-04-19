import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AddressInputBoxProps {
    onSubmit: (address: string) => void;
    isLoaded: boolean;
    addressValue: string;
    onAddressChange: (newAddress: string) => void;
}

const AddressInputBox: React.FC<AddressInputBoxProps> = ({ onSubmit, isLoaded, addressValue, onAddressChange }) => {
    const [debouncedInput, setDebouncedInput] = useState(addressValue);
    const inputRef = useRef<HTMLInputElement>(null);
    const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const debounceTimerRef = useRef<number | null>(null);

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