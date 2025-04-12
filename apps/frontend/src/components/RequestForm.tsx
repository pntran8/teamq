import React from 'react';

interface RequestFormProps {
    newRequest: any;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleSubmitForm: (e: React.FormEvent) => void;
}

const RequestForm: React.FC<RequestFormProps> = ({ newRequest, handleInputChange, handleSubmitForm }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center transition-opacity">
            <form
                onSubmit={handleSubmitForm}
                className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md"
            >
                <h2 className="text-2xl font-semibold mb-4">Create New Request</h2>

                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                    type="text"
                    name="name"
                    value={newRequest.name}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-md mb-4"
                />

                {/* Service Type Dropdown */}
                <label className="block text-sm font-medium text-gray-700">Service Request Type</label>
                <select
                    name="serviceRequestType"
                    value={newRequest.serviceRequestType}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-md mb-4"
                >
                    <option value="">Select Type</option>
                    <option value="Medical">Medical Request</option>
                    <option value="Interpreter">Interpreter Request</option>
                </select>

                {/* Conditional Device and Language Fields */}
                {newRequest.serviceRequestType === 'Medical' && (
                    <>
                        <label className="block text-sm font-medium text-gray-700">Device Type</label>
                        <select
                            name="device"
                            value={newRequest.device}
                            onChange={handleInputChange}
                            className="w-full p-2 border border-gray-300 rounded-md mb-4"
                        >
                            <option value="">Select Device</option>
                            <option value="Oxygen Mask">Oxygen Mask</option>
                            <option value="Wheelchair">Wheelchair</option>
                            <option value="Bed">Bed</option>
                            <option value="Crutches">Crutches</option>
                            <option value="Ambulance">Ambulance</option>
                        </select>
                    </>
                )}

                {newRequest.serviceRequestType === 'Interpreter' && (
                    <>
                        <label className="block text-sm font-medium text-gray-700">Language</label>
                        <select
                            name="language"
                            value={newRequest.language}
                            onChange={handleInputChange}
                            className="w-full p-2 border border-gray-300 rounded-md mb-4"
                        >
                            <option value="">Select Language</option>
                            <option value="English">English</option>
                            <option value="Spanish">Spanish</option>
                            <option value="Portuguese">Portuguese</option>
                            <option value="Mandarin">Mandarin</option>
                            <option value="Haitian Creole">Haitian Creole</option>
                            <option value="Other">Other</option>
                        </select>

                        {newRequest.language === 'Other' && (
                            <input
                                type="text"
                                name="language"
                                value={newRequest.language}
                                onChange={handleInputChange}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                placeholder="Enter Language"
                            />
                        )}
                    </>
                )}

                <button type="submit" className="w-full bg-[#1A3C7E] text-white p-2 rounded-md">
                    Submit Request
                </button>
            </form>
        </div>
    );
};

export default RequestForm;