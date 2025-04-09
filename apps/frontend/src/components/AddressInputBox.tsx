import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AddressInputBoxProps {
    onSubmit: (address: string) => void;
    isLoaded: boolean;
}

const AddressInputBox: React.FC<AddressInputBoxProps> = ({ onSubmit, isLoaded }) => {
    const [address, setAddress] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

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
        };
    }, [isLoaded, initAutocomplete]);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (address.trim()) {
            onSubmit(address);
        }
    };

    return (
        <div className="p-5">
            <form className="flex justify-center items-center max-w-3/4 space-x-3" onSubmit={handleSubmit}>
                    <input
                        ref={inputRef}
                        type="text"
                        name="address"
                        placeholder="Address"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-7/8 h-full border border-white/20 rounded-md text-sm p-2"
                        disabled={!isLoaded}
                    />
                    <button
                        type="submit"
                        className="w-1/8 h-full bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors"
                        disabled={!isLoaded}
                    >
                        Submit
                    </button>
                </form>
        </div>
    );
};

    export default AddressInputBox;