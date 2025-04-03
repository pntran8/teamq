import React from 'react';
import {DirectoryCombobox} from "./directory-combobox.tsx";

const DirectoryBanner = () => {
    return (
        <div>
            <div className="bg-[#1e2749] text-left text-highlight w-full h-20">
                <div className="text-center p-5">
                    <h1 className="font-bold text-xl pb-4">Welcome, User!</h1>
                </div>
            </div>
            <div className="bg-[#98aad2] text-left w-full h-15">
                <div className="text-center p-3">
                    <DirectoryCombobox/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryBanner;
