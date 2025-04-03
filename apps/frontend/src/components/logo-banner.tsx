import React from 'react';

const LogoBanner = () => {
    return (
        <div className="flex mb-4 h-1/2">
            <div className="flex justify-center items-center w-1/3">
                <img src="../../public/Brigham_&_Women's_Hospital_MGB_Logo.svg"  alt="logo" width = '300'  />
            </div>
            <div className="w-1/3"></div>
            <div className="w-1/3"></div>
        </div>
    );
};

export default LogoBanner;
