import React, { useState } from 'react';
import { LuTriangleAlert } from "react-icons/lu";
import {X} from "lucide-react";

type DisclaimerProps = {
    open: boolean;
    onClose: () => void;
};

function Disclaimer({open,onClose }: DisclaimerProps) {
    if (!open) return null;
    return(
        <div onClick={onClose}
             className={'fixed inset-0 flex justify-center items-center transition-colors ${open ? "visible bg-black/20" : "invisible"}'
        }>
            <div
                onClick={(e) => e.stopPropagation()}
                className={'relative bg-white rounded-xl p-6 transition-all duration-300  ${open ? "scale-100 opacity-100" : "scale-125 opacity 0"}'
                }>

                <button
                    onClick={onClose}
                    className = 'absolute top-2 right-2 p-1 rounded-lg text-gray-400 bg-white hover:bg-gray-50 hover:text-gray-600'>
                    <X />

                </button>

                <div className="flex items-center text-center flex-col z-20 mb-4 gap-1">
                    <LuTriangleAlert className="text-red-600 animate-ping text-xl"></LuTriangleAlert>
                    <div className="text-sm text-bold text-red-950 font-istok-web mx-auto my-4 w-56">
                        <h3 className = 'text-lg font-black font-bold'> Disclaimer! </h3>
                        <p className = 'text-sm text-gray-500'>
                            This website is a term project exercise for WPI CS 3733
                            Software Engineering (Prof. Wong) and is not to be confused with the actual Brigham &
                            Women’s Hospital website.
                        </p>
                    </div>
                </div>

            </div>
        </div>

    );
}
export default Disclaimer;