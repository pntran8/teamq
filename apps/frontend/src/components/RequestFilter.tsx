import React, { useState } from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';

type RequestFilterProps = {
    requests: Request[];
    filteredRequests: Request[];
    setFilteredRequests: (filters: Request[]) => void;
    closeFilter: () => void;
};

const RequestFilter: React.FC<RequestFilterProps> = ({ requests, setFilteredRequests, closeFilter }) => {
    const [filters, setFilters] = useState({
        status: [] as string[],
        serviceRequestType: [] as string[],
        startDate: '',
        endDate: ''
    });

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, checked } = e.target;
        setFilters(prev => {
            const prevValues = prev[name as keyof typeof prev] as string[];
            const updatedValues = checked
                ? [...prevValues, value]
                : prevValues.filter(v => v !== value);
            return { ...prev, [name]: updatedValues };
        });
    };

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        setFilters({
            status: [],
            serviceRequestType: [],
            startDate: '',
            endDate: ''
        });
        setFilteredRequests(requests);
        closeFilter();
    };

    const applyFilters = () => {
        let filtered = [...requests];
        if (filters.status.length) {
            filtered = filtered.filter(r => filters.status.includes(r.status));
        }
        if (filters.serviceRequestType.length) {
            filtered = filtered.filter(r => filters.serviceRequestType.includes(r.serviceRequestType));
        }
        if (filters.startDate) {
            filtered = filtered.filter(r => new Date(r.date) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            filtered = filtered.filter(r => new Date(r.date) <= new Date(filters.endDate));
        }
        setFilteredRequests(filtered);
        closeFilter();
    };

    return (
        <div className="relative text-sm text-black space-y-4 px-2">
            <div className="text-lg font-bold">Filters</div>

            {/* Status Filter */}
            <details className="group open:mb-2">
                <summary className="cursor-pointer px-2 py-1 bg-[#d3e4e4] rounded-md font-medium transition hover:bg-[#bdd4d4] group-open:bg-[#a9c9c9]">
                    Status
                </summary>
                <div className="mt-2 flex flex-col gap-2">
                    {['Unassigned', 'Assigned', 'Working', 'Done'].map(status => (
                        <label key={status} className="flex items-center text-left gap-2 m-0 p-0">
                            <input
                                type="checkbox"
                                name="status"
                                value={status}
                                checked={filters.status.includes(status)}
                                onChange={handleCheckboxChange}
                                className="m-0"
                            />
                            {status}
                        </label>
                    ))}
                </div>
            </details>

            {/* Request Type Filter */}
            <details className="group open:mb-2">
                <summary className="cursor-pointer px-2 py-1 bg-[#f0e2cc] rounded-md font-medium transition hover:bg-[#e6d4ba] group-open:bg-[#dec9aa]">
                    Request Type
                </summary>
                <div className="mt-2 flex flex-col gap-2">
                    {['Equipment', 'Interpreter', 'Transportation', 'Maintenance'].map(type => (
                        <label key={type} className="flex items-center text-left gap-2 m-0 p-0">
                            <input
                                type="checkbox"
                                name="serviceRequestType"
                                value={type}
                                checked={filters.serviceRequestType.includes(type)}
                                onChange={handleCheckboxChange}
                                className="m-0"
                            />
                            {type}
                        </label>
                    ))}
                </div>
            </details>

            {/* Date Range Filter */}
            <details className="group open:mb-2">
                <summary className="cursor-pointer px-2 py-1 bg-[#dee1f5] rounded-md font-medium transition hover:bg-[#ccd0ee] group-open:bg-[#bcc0e7]">
                    Date Range
                </summary>
                <div className="mt-2 flex flex-col gap-2">
                    <label className="text-sm text-left">
                        Start Date
                        <input
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleDateChange}
                            className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                        />
                    </label>
                    <label className="text-sm text-left">
                        End Date
                        <input
                            type="date"
                            name="endDate"
                            min={filters.startDate || undefined}
                            value={filters.endDate}
                            onChange={handleDateChange}
                            className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                        />
                    </label>
                </div>
            </details>

            {/* Action Buttons */}
            <div className="flex flex-col items-start gap-2 pt-2">
                <button
                    type="button"
                    onClick={applyFilters}
                    className="bg-[#1D2D24] hover:bg-[#213C2D] text-white px-4 py-2 rounded-md transition text-sm"
                    style={{ width: 'fit-content' }}
                >
                    Apply Filters
                </button>
                <button
                    type="button"
                    onClick={clearFilters}
                    className="bg-[#CB8A8B] hover:bg-[#BE6D6F] text-white px-4 py-2 rounded-md transition text-sm"
                    style={{ width: 'fit-content' }}
                >
                    Clear Filters
                </button>
            </div>
        </div>
    );
};

export default RequestFilter;
