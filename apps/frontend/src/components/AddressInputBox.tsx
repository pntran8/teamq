import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AddressInputBoxProps {
    onSubmit: (address: string) => void;
    isLoaded: boolean;
}

const AddressInputBox: React.FC<AddressInputBoxProps> = ({ onSubmit, isLoaded }) => {
    const [address, setAddress] = useState('');
    const [debouncedInput, setDebouncedInput] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const debounceTimerRef = useRef<number | null>(null);

    const initAutocomplete = useCallback(() => {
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
                    setAddress(place.formatted_address);
                    setDebouncedInput(place.formatted_address);
                }
            });
        }
    }, []);

    useEffect(() => {
        if (isLoaded && window.google && window.google.maps.places) {
            initAutocomplete();
        }

        return () => {
            if (autoCompleteRef.current) {
                window.google.maps.event.clearInstanceListeners(autoCompleteRef.current);
            }
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [isLoaded, initAutocomplete]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setAddress(newValue);

        if (debounceTimerRef.current) {
            window.clearTimeout(debounceTimerRef.current);
        }
        
        debounceTimerRef.current = window.setTimeout(() => {
            setDebouncedInput(newValue);
        }, 500);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (address.trim()) {
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
            onSubmit(address);
        }
    };

    return (
        <div className="w-full p-5">
            <form className="flex justify-center items-center min-w-3/4 space-x-3" onSubmit={handleSubmit}>
                    <input
                        ref={inputRef}
                        type="text"
                        name="address"
                        placeholder="Address"
                        required
                        value={address}
                        onChange={handleInputChange}
                        className="w-7/8 h-full border border-white/20 rounded-md text-sm p-2"
                        disabled={!isLoaded}
                    />
                    <button
                        type="submit"
                        className="w-1/8 h-full bg-other-dark p-1 text-other-light text-sm rounded-md hover:bg-other-mid transition-colors"
                        disabled={!isLoaded}
                    >
                        Submit
                    </button>
                </form>
        </div>
    );
};

    export default AddressInputBox;