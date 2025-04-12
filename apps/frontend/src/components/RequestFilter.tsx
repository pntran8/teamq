import React from 'react';

interface RequestFilterProps {
    filters: {
        status: string[];
        serviceRequestType: string[];
        assignedTo: string[];
        device: string[];
        language: string[];
        startDate: string;
        endDate: string;
    };
    handleCheckboxChange: (category: string, value: string) => void;
    handleDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    clearFilters: () => void;
    assignedPeople: string[];
}

const statusOptions = ['pending', 'completed'];
const serviceTypeOptions = ['Medical', 'Interpreter'];
const deviceOptions = ['Oxygen Mask', 'Wheelchair', 'Bed', 'Crutches', 'Ambulance'];
const languageOptions = ['English', 'Spanish', 'Portuguese', 'Mandarin', 'Haitian Creole', 'Other'];

const RequestFilter: React.FC<RequestFilterProps> = ({
                                                         filters,
                                                         handleCheckboxChange,
                                                         handleDateChange,
                                                         clearFilters,
                                                         assignedPeople
                                                     }) => {
    const renderCheckboxGroup = (label: string, options: string[], category: string, selectedValues: string[]) => (
        <div className="mb-4">
            <p className="font-medium text-sm text-gray-700 mb-2">{label}</p>
            <div className="flex flex-wrap gap-4">
                {options.map((option) => (
                    <label key={option} className="text-sm text-gray-600">
                        <input
                            type="checkbox"
                            checked={selectedValues.includes(option)}
                            onChange={() => handleCheckboxChange(category, option)}
                            className="mr-2"
                        />
                        {option}
                    </label>
                ))}
            </div>
        </div>
    );

    return (
        <div className="mb-6 p-4 bg-white rounded-lg shadow-md w-full">
            <h2 className="text-lg font-semibold text-[#1A3C7E] mb-4">Filters</h2>

            {renderCheckboxGroup('Status', statusOptions, 'status', filters.status)}
            {renderCheckboxGroup('Service Request Type', serviceTypeOptions, 'serviceRequestType', filters.serviceRequestType)}
            {renderCheckboxGroup('Device Type', deviceOptions, 'device', filters.device)}
            {renderCheckboxGroup('Language', languageOptions, 'language', filters.language)}
            {assignedPeople.length > 0 && renderCheckboxGroup('Assigned To', assignedPeople, 'assignedTo', filters.assignedTo)}

            <div className="mb-4 mt-2">
                <p className="font-medium text-sm text-gray-700 mb-2">Date Range</p>
                <div className="flex flex-col md:flex-row gap-4">
                    <input
                        type="date"
                        name="startDate"
                        value={filters.startDate}
                        onChange={handleDateChange}
                        className="p-2 border border-gray-300 rounded-md"
                    />
                    <input
                        type="date"
                        name="endDate"
                        value={filters.endDate}
                        onChange={handleDateChange}
                        className="p-2 border border-gray-300 rounded-md"
                    />
                </div>
            </div>

            <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
            >
                Clear Filters
            </button>
        </div>
    );
};

export default RequestFilter;
