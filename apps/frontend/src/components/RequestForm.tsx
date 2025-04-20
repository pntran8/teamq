import React, { useEffect, useState } from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';
import {useAdminState} from "./IsAdmin.ts";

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

    const[today, setToday]= useState<string|undefined>();
    const isAdmin = useAdminState();
    const [employees, setEmployees] = useState<Employee[]>([]);

    useEffect(() => {
        setToday(new Date().toISOString().substring(0, 16))

        if (isAdmin) {
            const fetchEmployees = async () => {
                try {
                    const response = await fetch('/api/employee');
                    const data = await response.json();
                    console.log("Data: ", data);
                    setEmployees(data);
                } catch (error) {
                    console.error('Error fetching employees:', error);
                }
            };
            fetchEmployees();
            console.log("employees fetch: ", employees);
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
                className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
                required={required}
                disabled={disabled}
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
        <div className="bg-[#D0E2E6] p-5 rounded-lg max-w-4xl w-full h-6/7">
            <h2 className="text-2xl font-semibold text-black mb-6">Create New Request</h2>
            <form onSubmit={handleSubmitForm}>
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6 h-100 overflow-y-auto">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={newRequest.name}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
                            required
                        />
                    </div>

                    {/* Location */}
                    {renderSelect(
                        'Location',
                        'location',
                        newRequest.location,
                        ['Imaging', 'Urgent Care', 'Phlebotomy', 'Pharmacy', 'Specialty', 'Hospital Wards'],
                        true,
                    )}

                    {/* Service Request Type */}
                    {renderSelect(
                        'Service Request Type',
                        'serviceRequestType',
                        newRequest.serviceRequestType,
                        ['Equipment', 'Interpreter', 'Transportation', 'Maintenance'],
                        true,
                        !!newRequest?.requestID
                    )}

                    {/* Schedule For Date */}
                    <div>
                        <label className="block text-sm font-medium text-[#1D2D24]">Schedule For Date</label>
                        <input
                            type="datetime-local"
                            id={"Schedule For Date"}
                            name="date"
                            value={newRequest.date ? new Date(newRequest.date).toISOString().slice(0, 16) : ''}
                            min = {today}
                            onChange={handleInputChange}
                            className="w-full border-[2px] border-black p-2 mt-2 rounded-md"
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
                        true,
                        !isAdmin
                    )}

                    {/* if they picked assigned, select employees to it */}
                    {newRequest.status === 'Assigned' && isAdmin && (
                        <div>
                            <label className="block text-sm font-medium text-[#1D2D24]">
                                Assign Employee
                            </label>
                            <select
                                name="assignedEmpID"
                                value={newRequest.assignedEmpID}
                                onChange={handleInputChange}
                                className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
                                required
                            >
                                <option value="" disabled>
                                    Select Employee
                                </option>
                                {employees.map((employee) => (
                                    <option key={employee.eid} value={employee.eid}>
                                        {employee.email} - {employee.dept} ({employee.eid.slice(0, 8).toUpperCase()})
                                    </option>
                                ))}
                            </select>
                        </div>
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
                                <label className="block text-sm font-medium text-[#1D2D24]">
                                    Quantity
                                </label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={newRequest.EquipmentRequest?.quantity || ''}
                                    onChange={handleInputChange}
                                    className="w-full border-[2px] border-black p-2 mt-1 rounded-md"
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
                                    <label className="block text-sm font-medium text-[#1D2D24]">
                                        Custom Language
                                    </label>
                                    <input
                                        type="text"
                                        name="customLanguage"
                                        value={newRequest.InterpreterRequest?.customLanguage || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-2 border-[2px] border-black mt-1 rounded-md"
                                        placeholder="Enter custom language"
                                        required
                                    />
                                </div>
                            )}
                            {renderSelect('Preferred Communication Mode', 'commMode', newRequest.InterpreterRequest?.commMode ?? '', ['Speaking', 'Reading', 'Writing'], true)}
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
                                <label className="block text-sm font-medium text-[#1D2D24]">
                                    Number of Patients
                                </label>
                                <input
                                    type="number"
                                    name="numPatients"
                                    value={newRequest.TransportationRequest?.numPatients || ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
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
                                'Broken Item',
                                'equipment',
                                newRequest.MaintenanceRequest?.equipment ?? '',
                                ['Elevator', 'Power', 'Plumbing', 'Lighting'],
                                true
                            )}
                            <div>
                                <label className="block text-sm font-medium text-[#1D2D24]">
                                    Last Fixed
                                </label>
                                <input
                                    type="datetime-local"
                                    name="lastFixed"
                                    value={newRequest.MaintenanceRequest?.lastFixed ? new Date(newRequest.MaintenanceRequest?.lastFixed).toISOString().slice(0, 16) : ''}
                                    max={today}
                                    onChange={handleInputChange}
                                    className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
                                    required
                                />
                            </div>
                            <script>
                                const datetimeLocalInput = document.getElementById('date') as HTMLInputElement;
                                const maxDate = new Date().toISOString().slice(0, 16);
                                datetimeLocalInput.max = maxDate;
                            </script>
                            <div className="text-xs">Developers: Mike & Robbie</div>
                        </>
                    )}

                    {/* Comments */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-[#1D2D24]">
                            Comments (optional)
                        </label>
                        <textarea
                            name="comments"
                            value={newRequest.comments}
                            onChange={handleInputChange}
                            className="w-full p-2 mt-1 border-[2px] border-black rounded-md"
                            rows={3}
                            placeholder="Additional details..."
                        />
                    </div>

                    {/* Submit and Cancel Buttons */}
                    <div className="md:col-span-2 flex justify-between">
                        <button
                            type="submit"
                            className="bg-[#1D2D24] hover:bg-[#213C2D] text-white p-2 rounded-md transition"
                        >
                            Submit Request
                        </button>

                        <button
                            type="button"
                            className="bg-[#CB8A8B] hover:bg-[#BE6D6F] text-white p-2 rounded-md transition"
                            onClick={handleCloseForm}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default RequestForm;