import React, { useEffect, useState } from 'react';
import type { Request } from '../routes/RequestDashboard';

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
    const [today, setToday] = useState('');

    useEffect(() => {
        const now = new Date();
        const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
        setToday(local);
    }, []);

    const renderSelect = (
        label: string,
        name: string,
        value: string,
        options: string[],
        required = false
    ) => (
        <div>
            <label className="block text-sm font-medium text-[#1D2D24]">{label}</label>
            <select
                name={name}
                value={value}
                onChange={handleInputChange}
                className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                required={required}
            >
                <option value="" disabled>Select {label}</option>
                {options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="bg-[#D0E2E6] p-6 rounded-lg max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-lg">
            <h2 className="text-2xl font-semibold text-black mb-6">Create New Request</h2>
            <form onSubmit={handleSubmitForm}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={newRequest.name}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                            required
                        />
                    </div>

                    {renderSelect(
                        'Location',
                        'location',
                        newRequest.location,
                        ['Imaging', 'Urgent Care', 'Phlebotomy', 'Pharmacy', 'Specialty', 'Hospital Wards'],
                        true
                    )}

                    {renderSelect(
                        'Service Request Type',
                        'serviceRequestType',
                        newRequest.serviceRequestType,
                        ['Equipment', 'Interpreter', 'Transportation', 'Maintenance'],
                        true
                    )}

                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Date</label>
                        <input
                            type="datetime-local"
                            name="date"
                            value={newRequest.date}
                            min={today}
                            onChange={handleInputChange}
                            className="w-full border-[2px] border-black p-2 mt-1 rounded-md bg-white"
                            required
                        />
                    </div>

                    {renderSelect(
                        'Priority',
                        'priority',
                        newRequest.priority,
                        ['Low', 'Medium', 'High', 'Emergency'],
                        true
                    )}

                    {renderSelect(
                        'Status',
                        'status',
                        newRequest.status,
                        ['Unassigned', 'Assigned', 'Working', 'Done'],
                        true
                    )}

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
                                <label className="block text-sm font-medium text-[#1D2D24]">Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={newRequest.EquipmentRequest?.quantity ?? ''}
                                    onChange={handleInputChange}
                                    className="w-full border-[2px] border-black p-2 mt-1 rounded-md bg-white"
                                    placeholder="Enter Quantity"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Cole & Abhi</div>
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Interpreter' && (
                        <>
                            {renderSelect(
                                'Language',
                                'language',
                                newRequest.InterpreterRequest?.language ?? '',
                                ['English', 'Spanish', 'Portuguese', 'Mandarin', 'Haitian Creole', 'Other'],
                                true
                            )}
                            {newRequest.InterpreterRequest?.language === 'Other' && (
                                <div>
                                    <label className="block text-sm font-medium text-[#1D2D24]">Custom Language</label>
                                    <input
                                        type="text"
                                        name="customLanguage"
                                        value={newRequest.InterpreterRequest?.customLanguage || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-2 border-[2px] border-black mt-1 rounded-md bg-white"
                                        placeholder="Enter custom language"
                                        required
                                    />
                                </div>
                            )}
                            {renderSelect(
                                'Preferred Communication Mode',
                                'commMode',
                                newRequest.InterpreterRequest?.commMode ?? '',
                                ['Speaking', 'Reading', 'Writing'],
                                true
                            )}
                            <div className="text-xs">Created for Iteration 1</div>
                        </>
                    )}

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
                                <label className="block text-sm font-medium text-[#1D2D24]">Number of Patients</label>
                                <input
                                    type="number"
                                    name="numPatients"
                                    value={newRequest.TransportationRequest?.numPatients ?? ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                                    placeholder="Number Of Patients"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Cindy & Felicia</div>
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Maintenance' && (
                        <>
                            {renderSelect(
                                'Broken Item',
                                'equipment',
                                newRequest.MaintenanceRequest?.equipment ?? '',
                                ['Elevator', 'Power', 'Plumbing', 'Lighting'],
                                true
                            )}
                            <div>
                                <label className="block text-sm font-medium text-[#1D2D24]">Last Fixed</label>
                                <input
                                    type="datetime-local"
                                    name="lastFixed"
                                    value={newRequest.MaintenanceRequest?.lastFixed ?? ''}
                                    max={today}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                                    required
                                />
                            </div>
                            <div className="text-xs">Developers: Mike & Robbie</div>
                        </>
                    )}

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-[#1D2D24]">Comments (optional)</label>
                        <textarea
                            name="comments"
                            value={newRequest.comments}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                            rows={3}
                            placeholder="Additional details..."
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-between">
                    <button
                        type="submit"
                        className="mt-2 bg-[#1D2D24] hover:bg-[#213C2D] text-white p-2 rounded-md transition "
                    >
                        Submit Request
                    </button>
                    <button
                        type="button"
                        className="mt-2 bg-[#CB8A8B] hover:bg-[#BE6D6F] text-white p-2 rounded-md transition"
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
