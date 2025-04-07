import React from 'react';
import DirectoryBanner from '../components/directory-banner';
import DirectingMap from "../components/DirectingMap.tsx";
import AddressInputBox from "../components/AddressInputBox.tsx";

const DirectoryPage = () => {
    return (
        <div>
            <DirectoryBanner />
            <div className="flex-col justify-center items-center min-h-screen bg-[#98aad2]">
                <div>
                    <AddressInputBox/>
                </div>
                <div>
                    <DirectingMap/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryPage;
