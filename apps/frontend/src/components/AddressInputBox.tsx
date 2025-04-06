import React from 'react';

const AddressInputBox = () => {
    return (
        <div className="p-5">
            <form className="flex justify-center items-center max-w-3/4 space-x-3">
                <input
                    type="text"
                    name="address"
                    placeholder="Address"
                    required
                    className="w-7/8 h-full border border-white/20 rounded-md text-sm"
                />
                <button
                    type="submit"
                    className="w-1/8 h-full bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors"
                >
                    Submit
                </button>
            </form>
        </div>
    );
};

export default AddressInputBox;
