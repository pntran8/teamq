import React, { useEffect, useState } from 'react';
import type {Request} from '../routes/RequestDashboard.tsx';

type RequestFilterProps = {
    requests: Request[];
    filteredRequests: Request[];
    setFilteredRequests: (filters: Request[]) => void;
};

const RequestFilter: React.FC<RequestFilterProps> = ({requests,filteredRequests,setFilteredRequests}) => {

    const [filters, setFilters] = useState({
            status: [] as string[],
            serviceRequestType: [] as string[],
            startDate: '',
            endDate: ''
        }
    );

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, checked } = e.target;
        setFilters((prev) => {
            const prevValues = prev[name as keyof typeof prev] as string[];
            const updatedValues = checked ? [...prevValues, value] : prevValues.filter((v) => v !== value);
            return {
                ...prev,
                [name]: updatedValues
            };
        });
    };

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        setFilters({
            status: [],
            serviceRequestType: [],
            startDate: '',
            endDate: ''
        });
        applyFilters();
    };

    const applyFilters = () => {
        let filtered = [...requests];
        console.log(filters.status);
        console.log(filters.serviceRequestType);
        console.log(filters.startDate);
        console.log(filters.endDate);
        if (filters.status.length) {
            filtered = filtered.filter((r) => filters.status.includes(r.status));
        }
        if (filters.serviceRequestType.length) {
            filtered = filtered.filter((r) => filters.serviceRequestType.includes(r.serviceRequestType));
        }
        if (filters.startDate.length) {
            filtered = filtered.filter((r) => new Date(r.date) >= new Date(filters.startDate));
        }
        if (filters.endDate.length) {
            filtered = filtered.filter((r) => new Date(r.date) <= new Date(filters.endDate));
        }

        setFilteredRequests(filtered);
    };

    return (
        <div>
            <div className="text-left text-3xl text-black pb-5">Filters</div>
            <form>
                {/* Status */}
                <details className="mb-4">
                    <summary className="cursor-pointer font-medium text-gray-700">Status</summary>

                        {['Unassigned', 'Assigned', 'Working', 'Done'].map((status) => (
                            <div className="flex fex-row items-center gap-2">
                                <label key={status} className="flex flex-row items-center gap-2">
                                    <input
                                        type="checkbox"
                                        name="status"
                                        value={status}
                                        checked={filters.status.includes(status)}
                                        onChange={handleCheckboxChange}
                                        className="w-1/8 mt-2"
                                    />
                                    <div className={"w-7/8"}>
                                         {status}
                                    </div>
                                </label>
                            </div>
                        ))}
                </details>

                {/* Service Type */}
                <details className="mb-4">
                    <summary className="cursor-pointer font-medium text-gray-700">Request Type</summary>
                    {['Equipment', 'Interpreter', 'Transportation', 'Maintenance'].map((type) => (
                        <div className="flex fex-row items-center gap-2">
                            <label key={type} className="flex flex-row items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="serviceRequestType"
                                    value={type}
                                    checked={filters.serviceRequestType.includes(type)}
                                    onChange={handleCheckboxChange}
                                    className="w-1/8 mt-2"
                                />
                                <div className={"w-7/8"}>
                                    {type}
                                </div>
                            </label>
                        </div>
                    ))}
                </details>

                {/* Date Range */}
                <details className="mb-4">
                    <summary className="cursor-pointer font-medium text-gray-700">
                        Date Range
                    </summary>
                    <div className="mt-2 space-y-2">
                        <label className="text-sm">
                            Start Date
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleDateChange}
                                className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                            />
                        </label>
                        <label className="text-sm">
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
                <button
                    type={'button'}
                    onClick={applyFilters}
                    className="w-full mt-2 bg-[#1D2D24] hover:bg-[#213C2D] text-white p-2 rounded-md transition"
                >
                    Apply Filters
                </button>
                <button
                    type={'button'}
                    onClick={clearFilters}
                    className="w-full mt-2 bg-[#CB8A8B] hover:bg-[#BE6D6F] text-white p-2 rounded-md transition"
                >
                    Clear Filters
                </button>
            </form>
        </div>
    );
};

export default RequestFilter;
