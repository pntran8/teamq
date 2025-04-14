import React from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';

type RequestFormProps = {
    newRequest: Request;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    handleSubmitForm: (e: React.FormEvent) => void;
    handleCloseForm: () => void;
};

const RequestForm: React.FC<RequestFormProps> = ({
                                                     newRequest,
                                                     handleInputChange,
                                                     handleSubmitForm,
                                                     handleCloseForm,
                                                 }) => {
    const renderSelect = (
        label: string,
        name: string,
        value: string,
        options: string[],
        required: boolean = false
    ) => (
        <div>
            <label className="block text-sm font-medium text-gray-700">{label}</label>
            <select
                name={name}
                value={value}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                required={required}
            >
                <option value="" disabled>Select {label}</option>{options
                .filter((opt) => opt !== undefined && opt !== null)
                .map((option, index) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full">
            <h2 className="text-2xl font-semibold text-[#1A3C7E] mb-6">Create New Request</h2>

            <form onSubmit={handleSubmitForm}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={newRequest.name}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <input
                            type="text"
                            name="location"
                            value={newRequest.location}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    {/* Service Request Type */}
                    {renderSelect(
                        'Service Request Type',
                        'serviceRequestType',
                        newRequest.serviceRequestType,
                        ['Equipment', 'Interpreter', 'Transportation', 'Maintenance'],
                        true
                    )}

                    {/* Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input
                            type="datetime-local"
                            name="date"
                            value={newRequest.date}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    {/* Priority */}
                    {renderSelect(
                        'Priority',
                        'priority',
                        newRequest.priority,
                        ['Low', 'Medium', 'High', 'Emergency'],
                        true
                    )}

                    {/* Status */}
                    {renderSelect(
                        'Status',
                        'status',
                        newRequest.status,
                        ['Unassigned', 'Assigned', 'Working', 'Done'],
                        true
                    )}

                    {/* Equipment */}
                    {newRequest.serviceRequestType === 'Equipment' && (
                        <>
                            {renderSelect(
                                'Device',
                                'device',
                                newRequest.EquipmentRequest?.device ?? '',
                                ['Oxygen Mask', 'Wheelchair', 'Bed', 'Crutches', 'Ambulance'],
                                true
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Quantity
                                </label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={newRequest.EquipmentRequest?.quantity || ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                    placeholder="Enter Quantity"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Cole & Abhi</div>
                        </>
                    )}

                    {/* Interpreter */}
                    {newRequest.serviceRequestType === 'Interpreter' && (
                        <>
                            {renderSelect(
                                'Language',
                                'language',
                                newRequest.InterpreterRequest?.language ?? '',
                                [
                                    'English',
                                    'Spanish',
                                    'Portuguese',
                                    'Mandarin',
                                    'Haitian Creole',
                                    'Other',
                                ],
                                true
                            )}

                            {newRequest.InterpreterRequest?.language === 'Other' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Custom Language
                                    </label>
                                    <input
                                        type="text"
                                        name="customLanguage"
                                        value={newRequest.InterpreterRequest?.customLanguage || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                        placeholder="Enter custom language"
                                        required
                                    />
                                </div>
                            )}
                            <div>
                                <input type="checkbox" id="speaking" value="Speaking" />
                                <label htmlFor="speaking"> Reading</label>
                                <br />
                                <input type="checkbox" id="reading" value="Reading" />
                                <label htmlFor="reading"> Reading</label>
                                <br />
                                <input type="checkbox" id="writing"value="Writing" />
                                <label htmlFor="writing"> Writing</label>
                                <br />
                            </div>
                            <div className="text-xs">Created for Iteration 1</div>
                        </>
                    )}

                    {/* Transportation */}
                    {newRequest.serviceRequestType === 'Transportation' && (
                        <>
                            {renderSelect(
                                'Method',
                                'method',
                                newRequest.TransportationRequest?.method ?? '',
                                ['Helicopter', 'Ambulance', 'Wheelchair Van', 'Plane'],
                                true
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Number of Patients
                                </label>
                                <input
                                    type="number"
                                    name="numPatients"
                                    value={newRequest.TransportationRequest?.numPatients || ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                    placeholder="Number Of Patients"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Cindy & Felicia</div>
                        </>
                    )}

                    {/* Maintenance */}
                    {newRequest.serviceRequestType === 'Maintenance' && (
                        <>
                            {renderSelect(
                                'Equipment',
                                'equipment',
                                newRequest.MaintenanceRequest?.equipment ?? '',
                                ['Elevator', 'Power', 'Plumbing', 'Lighting'],
                                true
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Last Fixed
                                </label>
                                <input
                                    type="datetime-local"
                                    name="lastFixed"
                                    value={newRequest.MaintenanceRequest?.lastFixed ?? ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Mike & Robbie</div>
                        </>
                    )}

                    {/* Comments */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Comments (optional)
                        </label>
                        <textarea
                            name="comments"
                            value={newRequest.comments}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border border-gray-300 rounded-md"
                            rows={3}
                            placeholder="Additional details..."
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-between">
                    <button
                        type="submit"
                        className="bg-[#1A3C7E] text-white px-4 py-2 rounded-md hover:bg-[#35408f] transition"
                    >
                        Submit Request
                    </button>

                    <button
                        type="button"
                        className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition"
                        onClick={handleCloseForm}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RequestForm;
