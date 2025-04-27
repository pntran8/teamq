import React, { useEffect, useState } from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';
import { useAdminState } from './IsAdmin.ts';

type RequestFormProps = {
    newRequest: Request;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    handleSubmitForm: (e: React.FormEvent) => void;
    handleCloseForm: () => void;
};

type Employee = {
    eid: string;
    dept: string;
    email: string;
};

const RequestForm: React.FC<RequestFormProps> = ({
                                                     newRequest,
                                                     handleInputChange,
                                                     handleSubmitForm,
                                                     handleCloseForm,
                                                 }) => {
    const [today, setToday] = useState<string | undefined>();
    const isAdmin = useAdminState();
    const [employees, setEmployees] = useState<Employee[]>([]);

    useEffect(() => {
        const now = new Date();
        const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        setToday(local);

        if (isAdmin) {
            const fetchEmployees = async () => {
                try {
                    const response = await fetch('/api/employee');
                    const data = await response.json();
                    setEmployees(data);
                } catch (error) {
                    console.error('Error fetching employees:', error);
                }
            };
            fetchEmployees();
        }
    }, [isAdmin]);

    const renderSelect = (
        label: string,
        name: string,
        value: string,
        options: string[],
        required: boolean = false,
        disabled: boolean = false
    ) => (
        <div>
            <label className="block text-sm font-medium text-[#1D2D24]">{label}</label>
            <select
                name={name}
                value={value}
                onChange={handleInputChange}
                className={`w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                required={required}
                disabled={disabled}
            >
                <option value="" disabled>Select {label}</option>
                {options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </div>
    );

    // Updated handleInputChange!
    const onInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;

        if (name === 'serviceRequestType') {
            // Reset related fields when service type changes
            handleInputChange({
                ...e,
                target: {
                    ...e.target,
                    name: name,
                    value: value,
                }
            });

            handleInputChange({
                ...e,
                target: {
                    ...e.target,
                    name: 'EquipmentRequest',
                    value: '',
                }
            });

            handleInputChange({
                ...e,
                target: {
                    ...e.target,
                    name: 'InterpreterRequest',
                    value: '',
                }
            });

            handleInputChange({
                ...e,
                target: {
                    ...e.target,
                    name: 'TransportationRequest',
                    value: '',
                }
            });

            handleInputChange({
                ...e,
                target: {
                    ...e.target,
                    name: 'MaintenanceRequest',
                    value: '',
                }
            });

        } else {
            handleInputChange(e);
        }
    };

    return (
        <div className="bg-[#D0E2E6] p-6 rounded-lg max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-lg">
            <h2 className="text-2xl font-semibold text-black mb-6">Create New Request</h2>
            <form onSubmit={handleSubmitForm}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={newRequest.name}
                            onChange={onInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                            required
                        />
                    </div>

                    {/* Location */}
                    {renderSelect('Location', 'location', newRequest.location, [
                        'Imaging', 'Urgent Care', 'Phlebotomy', 'Pharmacy', 'Specialty', 'Hospital Wards'
                    ], true)}

                    {/* Service Request Type */}
                    {renderSelect('Service Request Type', 'serviceRequestType', newRequest.serviceRequestType, [
                        'Equipment', 'Interpreter', 'Transportation', 'Maintenance'
                    ], true, !!newRequest?.requestID)}

                    {/* Date */}
                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Date</label>
                        <input
                            type="datetime-local"
                            name="date"
                            value={newRequest.date ? new Date(newRequest.date).toISOString().slice(0, 16) : ''}
                            min={today}
                            onChange={onInputChange}
                            className="w-full border-[2px] border-black p-2 mt-1 rounded-md bg-white"
                            required
                        />
                    </div>

                    {/* Priority */}
                    {renderSelect('Priority', 'priority', newRequest.priority, [
                        'Low', 'Medium', 'High', 'Emergency'
                    ], true)}

                    {/* Status */}
                    {renderSelect('Status', 'status', newRequest.status, [
                        'Unassigned', 'Assigned', 'Working', 'Done'
                    ], true, !isAdmin)}

                    {/* Assign Employee (if Assigned) */}
                    {newRequest.status === 'Assigned' && isAdmin && (
                        <div>
                            <label className="block text-sm font-medium text-[#1D2D24]">Assign Employee</label>
                            <select
                                name="assignedEmpID"
                                value={newRequest.assignedEmpID}
                                onChange={onInputChange}
                                className="w-full border-[2px] border-black p-2 mt-1 rounded-md bg-white"
                                required
                            >
                                <option value="" disabled>Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.eid} value={emp.eid}>
                                        {emp.email} - {emp.dept} ({emp.eid.slice(0, 8).toUpperCase()})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Conditional service-type-specific fields */}
                    {newRequest.serviceRequestType === 'Equipment' && (
                        <>
                            {renderSelect('Device', 'device', newRequest.EquipmentRequest?.device ?? '', [
                                'Oxygen Mask', 'Wheelchair', 'Bed', 'Crutches', 'Ambulance'
                            ], true)}
                            <div>
                                <label className="block text-sm font-medium text-[#1D2D24]">Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={newRequest.EquipmentRequest?.quantity ?? ''}
                                    onChange={onInputChange}
                                    className="w-full border-[2px] border-black p-2 mt-1 rounded-md bg-white"
                                    required
                                />
                            </div>
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Interpreter' && (
                        <>
                            {renderSelect('Language', 'language', newRequest.InterpreterRequest?.language ?? '', [
                                'English', 'Spanish', 'Portuguese', 'Mandarin', 'Haitian Creole', 'Other'
                            ], true)}

                            {newRequest.InterpreterRequest?.language === 'Other' && (
                                <div>
                                    <label className="block text-sm font-medium text-[#1D2D24]">Custom Language</label>
                                    <input
                                        type="text"
                                        name="customLanguage"
                                        value={newRequest.InterpreterRequest?.customLanguage ?? ''}
                                        onChange={onInputChange}
                                        className="w-full p-2 border-[2px] border-black mt-1 rounded-md bg-white"
                                        required
                                    />
                                </div>
                            )}

                            {renderSelect('Preferred Communication Mode', 'commMode', newRequest.InterpreterRequest?.commMode ?? '', [
                                'Speaking', 'Reading', 'Writing'
                            ], true)}
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Transportation' && (
                        <>
                            {renderSelect('Method', 'method', newRequest.TransportationRequest?.method ?? '', [
                                'Helicopter', 'Ambulance', 'Wheelchair Van', 'Plane'
                            ], true)}
                            <div>
                                <label className="block text-sm font-medium text-[#1D2D24]">Number of Patients</label>
                                <input
                                    type="number"
                                    name="numPatients"
                                    value={newRequest.TransportationRequest?.numPatients ?? ''}
                                    onChange={onInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                                    required
                                />
                            </div>
                        </>
                    )}

                    {newRequest.serviceRequestType === 'Maintenance' && (
                        <>
                            {renderSelect('Broken Item', 'equipment', newRequest.MaintenanceRequest?.equipment ?? '', [
                                'Elevator', 'Power', 'Plumbing', 'Lighting'
                            ], true)}
                            <div>
                                <label className="block text-sm font-medium text-[#1D2D24]">Last Fixed</label>
                                <input
                                    type="datetime-local"
                                    name="lastFixed"
                                    value={newRequest.MaintenanceRequest?.lastFixed
                                        ? new Date(newRequest.MaintenanceRequest.lastFixed).toISOString().slice(0, 16)
                                        : ''}
                                    max={today}
                                    onChange={onInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                                    required
                                />
                            </div>
                        </>
                    )}

                    {/* Comments */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-[#1D2D24]">Comments (optional)</label>
                        <textarea
                            name="comments"
                            value={newRequest.comments}
                            onChange={onInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md bg-white"
                            rows={3}
                            placeholder="Additional details..."
                        />
                    </div>
                </div>

                {/* Submit + Cancel buttons */}
                <div className="mt-6 flex justify-between">
                    <button
                        type="submit"
                        className="mt-2 bg-[#1D2D24] hover:bg-[#213C2D] text-white p-2 rounded-md transition"
                    >
                        Submit Request
                    </button>

                    <button
                        type="button"
                        className="mt-2 bg-[#e87b80] hover:bg-[#BE6D6F] text-white p-2 rounded-md transition"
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
