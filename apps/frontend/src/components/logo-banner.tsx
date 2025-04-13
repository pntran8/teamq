import React from 'react';

const LogoBanner = () => {
    return (
        <div className="flex bg-gradient-to-r from-home-light to-home-dark h-1/2 w-full ">
            <div className="flex ml-4 justify-left items-center w-1/3">
                <img src="../../public/Brigham_&_Women's_Hospital_MGB_Logo.svg" alt="logo" width = '300'  />
            </div>
            <div className="w-1/3"></div>
            <div className="w-1/3"></div>
        </div>
    );
};

export default LogoBanner;
