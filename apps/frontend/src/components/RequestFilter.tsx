import React, { useEffect, useState } from 'react';

type RequestFilterProps = {
    filters: {
        status: string[];
        serviceRequestType: string[];
        startDate: string;
        endDate: string;
    };
    handleCheckboxChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    clearFilters: () => void;
};

const RequestFilter: React.FC<RequestFilterProps> = ({ filters, handleCheckboxChange, handleDateChange, clearFilters }) => {
    const [selectedValues, setSelectedValues] = useState({
        status: filters.status,
        serviceRequestType: filters.serviceRequestType,
    });

    // Sync selectedValues with the incoming props (filters)
    useEffect(() => {
        setSelectedValues({
            status: filters.status,
            serviceRequestType: filters.serviceRequestType,
        });
    }, [filters]);

    return (
        <div>
            {/* Status */}
            <details className="mb-4">
                <summary className="cursor-pointer font-medium text-gray-700">Status</summary>
                <div className="mt-2 space-y-1">
                    {['pending', 'completed'].map((status) => (
                        <label key={status} className="block text-sm">
                            <input
                                type="checkbox"
                                name="status"
                                value={status}
                                checked={selectedValues.status.includes(status)}
                                onChange={handleCheckboxChange}
                                className="mr-2"
                            />
                            {status}
                        </label>
                    ))}
                </div>
            </details>

            {/* Service Type */}
            <details className="mb-4">
                <summary className="cursor-pointer font-medium text-gray-700">Service Type</summary>
                <div className="mt-2 space-y-1">
                    {['Equipment', 'Interpreter'].map((type) => (
                        <label key={type} className="block text-sm">
                            <input
                                type="checkbox"
                                name="serviceRequestType"
                                value={type}
                                checked={selectedValues.serviceRequestType.includes(type)}
                                onChange={handleCheckboxChange}
                                className="mr-2"
                            />
                            {type}
                        </label>
                    ))}
                </div>
            </details>

            {/* Date Range */}
            <details className="mb-4">
                <summary className="cursor-pointer font-medium text-gray-700">Date Range</summary>
                <div className="mt-2 space-y-2">
                    <label className="block text-sm">
                        Start Date
                        <input
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleDateChange}
                            className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                        />
                    </label>
                    <label className="block text-sm">
                        End Date
                        <input
                            type="date"
                            name="endDate"
                            value={filters.endDate}
                            onChange={handleDateChange}
                            className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                        />
                    </label>
                </div>
            </details>

            <button
                onClick={clearFilters}
                className="w-full mt-2 bg-red-500 text-white p-2 rounded-md hover:bg-red-600 transition"
            >
                Clear Filters
            </button>
        </div>
    );
};

export default RequestFilter;
