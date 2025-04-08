import React, { useEffect, useState } from 'react';
import {useNavigate} from "react-router-dom";

const BackButton: React.FC = () => {
    const navigate = useNavigate();
    const handleBack = () => {
        navigate(-1);
    };

    return(
        <button
            type="button"
            className="w-16 h-8 text-center text-[#131C3E]/100 font-semibold  rounded-full bg-[#1C436D]/60 font-sans text-base hover:bg-[#7F98BF] transition-colors duration-200"
            onClick={handleBack}
           >
            Back
        </button>
    );

};
export default BackButton;
