import React, { useState, useRef } from 'react';
import DirectoryBanner from '../components/directory-banner';

const DirectoryPage = () => {
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setCsvFile(e.target.files[0]);
            setShowSuccess(false); // Hide success message if new file selected
        }
    };

    const handleSubmit = () => {
        if (csvFile) {
            // Simulate successful submission
            console.log('Submitting file:', csvFile.name);
            setShowSuccess(true);

            setCsvFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="relative min-h-screen bg-[#98aad2]">
            <DirectoryBanner />

            <div className="absolute right-4 top-24 z-10 bg-[#ffffffcc] p-4 rounded-lg shadow-md w-64">
                <div className="flex flex-col space-y-2">
                    <label className="text-sm font-medium text-gray-800" htmlFor="csvUpload">
                        Upload CSV
                    </label>
                    <input
                        ref={fileInputRef}
                        type="file"
                        id="csvUpload"
                        accept=".csv"
                        onChange={handleFileChange}
                        className="text-sm text-gray-800 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                    />

                    {csvFile && (
                        <button
                            onClick={handleSubmit}
                            className="bg-blue-600 text-white text-sm font-semibold py-1 px-4 rounded hover:bg-blue-700 transition"
                        >
                            Submit to Database
                        </button>
                    )}

                    {showSuccess && (
                        <div className="text-green-700 text-sm font-medium mt-2">
                            File submitted successfully!
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-center items-center h-[calc(100vh-150px)]">
                <img
                    src="public/20_22_Patriot_Place_Map.png"
                    width="750"
                    alt="20_22_Patriot_Place_Map.png.jpg"
                />
            </div>
        </div>
    );
};

export default DirectoryPage;
