import React from 'react';

type RequestFormProps = {
    newRequest: {
        name: string;
        status: string;
        serviceRequestType: string;
        device: string;
        language: string;
        date: string;
        assignedTo: string;
    };
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleSubmitForm: (e: React.FormEvent) => void;
};

const RequestForm: React.FC<RequestFormProps> = ({
                                                     newRequest,
                                                     handleInputChange,
                                                     handleSubmitForm,
                                                 }) => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full">
                <h2 className="text-2xl font-semibold text-[#1A3C7E] mb-4">Create New Request</h2>

                <form onSubmit={handleSubmitForm}>
                    {/* Requestor Name */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Requestor Name</label>
                        <input
                            type="text"
                            name="name"
                            value={newRequest.name}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    {/* Status */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <select
                            name="status"
                            value={newRequest.status}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                        >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="in-progress">In Progress</option>
                        </select>
                    </div>

                    {/* Service Request Type */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Service Request Type</label>
                        <select
                            name="serviceRequestType"
                            value={newRequest.serviceRequestType}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                        >
                            <option value="Medical">Medical</option>
                            <option value="Interpreter">Interpreter</option>
                        </select>
                    </div>

                    {/* Conditional Fields for Service Type */}
                    {newRequest.serviceRequestType === 'Medical' && (
                        <>
                            {/* Device (Medical Only) */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Device</label>
                                <select
                                    name="device"
                                    value={newRequest.device}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                >
                                    <option value="">Select Device</option>
                                    <option value="Oxygen Mask">Oxygen Mask</option>
                                    <option value="Wheelchair">Wheelchair</option>
                                    <option value="Bed">Bed</option>
                                    <option value="Crutches">Crutches</option>
                                    <option value="Ambulance">Ambulance</option>
                                </select>
                            </div>
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Interpreter' && (
                        <>
                            {/* Language (Interpreter Only) */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Language</label>
                                <select
                                    name="language"
                                    value={newRequest.language}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border border-gray-300 rounded-md"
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
                                        className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                        placeholder="Enter Custom Language"
                                    />
                                )}
                            </div>
                        </>
                    )}

                    {/* Date */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input
                            type="date"
                            name="date"
                            value={newRequest.date}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    {/* Assigned To */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Assigned To</label>
                        <select
                            name="assignedTo"
                            value={newRequest.assignedTo}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                        >
                            <option value="">Select Assignee</option>
                            <option value="John Doe">John Doe</option>
                            <option value="Jane Smith">Jane Smith</option>
                            <option value="Alex Johnson">Alex Johnson</option>
                        </select>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-4 flex justify-between">
                        <button
                            type="submit"
                            className="bg-[#1A3C7E] text-white px-4 py-2 rounded-md hover:bg-[#35408f] transition"
                        >
                            Submit Request
                        </button>
                        <button
                            type="button"
                            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition"
                            onClick={() => window.location.reload()}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RequestForm;
