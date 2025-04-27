import React, { useEffect, useState } from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';
import {useSpeech} from "./SpeechContext";

type RequestFilterProps = {
    requests: Request[];
    filteredRequests: Request[];
    setFilteredRequests: (filters: Request[]) => void;
    closeFilter: () => void;
};

const RequestFilter: React.FC<RequestFilterProps> = ({ requests, setFilteredRequests, closeFilter }) => {
    const { transcript } = useSpeech();

    const [filters, setFilters] = useState({
        status: [] as string[],
        serviceRequestType: [] as string[],
        location: [] as string[],
        priority: [] as string[],
        startDate: '',
        endDate: ''
    });

    // turn spoken date into properly formatted date string
    function parseSpokenDateToString(spokenDate: string): string {
        try {
            // clean up the spoken date (make lowercase, remove commas and periods, etc)
            const cleanedDate = spokenDate.toLowerCase().replace(/[.,]/g, '').replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').trim();

            const timestamp = Date.parse(cleanedDate);
            const date = new Date(timestamp);
            // if invalid date
            if (isNaN(date.getTime())) return '';
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            return formattedDate;
        } catch {
            return '';
        }
    }

    // handle voice commands for date filters
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();
        if (normalized.includes('select start date')) {
            const value = normalized.replace(/.*select start date /, '').trim();
            console.log("start date: " + parseSpokenDateToString(value));

            setFilters(prev => ({
                ...prev,
                startDate: parseSpokenDateToString(value)
            }));
            setFilteredRequests(requests);
        }
        if (normalized.includes('clear start date')) {
            const value = normalized.replace(/.*clear start date /, '').trim();
            console.log("clearing start date: " + parseSpokenDateToString(value));

            setFilters(prev => ({
                ...prev,
                startDate: ''
            }));
            setFilteredRequests(requests);
        }
        else if (normalized.includes('select end date')) {
            const value = normalized.replace(/.*select start date /, '').trim();
            console.log("start date: " + parseSpokenDateToString(value));

            setFilters(prev => ({
                ...prev,
                endDate: parseSpokenDateToString(value)
            }));
            setFilteredRequests(requests);
        }
        if (normalized.includes('clear end date')) {
            const value = normalized.replace(/.*clear end date /, '').trim();
            console.log("clearing end date: " + parseSpokenDateToString(value));

            setFilters(prev => ({
                ...prev,
                endDate: ''
            }));
            setFilteredRequests(requests);
        }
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
            location: [],
            priority: [],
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
        if (filters.location.length) {
            filtered = filtered.filter(r => filters.location.includes(r.location));
        }
        if (filters.priority.length) {
            filtered = filtered.filter(r => filters.priority.includes(r.priority));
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

    const renderCheckboxGroup = (label: string, name: string, options: string[], color: string) => (
        <details id={`filter-${name}`} className="group open:mb-2">
            <summary className={`cursor-pointer px-2 py-1 rounded-md font-medium`} style={{ backgroundColor: color }}>
                {label}
            </summary>
            <div className="mt-2 flex flex-col items-start justify-center gap-2">
                {options.map(opt => (
                    <label key={opt} className="flex items-center gap-2 whitespace-nowrap">
                        <input
                            className="mt-2"
                            type="checkbox"
                            name={name}
                            value={opt}
                            checked={(filters as any)[name]?.includes(opt)}
                            onChange={handleCheckboxChange}
                        />
                        {opt}
                    </label>
                ))}
            </div>
        </details>
    );

    return (
        <div className="h-[75vh] flex flex-col justify-between">
            <div className="text-lg font-bold">Filters</div>
            <div className="flex flex-col justify-start relative text-sm text-black space-y-4 px-2 h-75 overflow-y-scroll">
                {renderCheckboxGroup('Status', 'status', ['Unassigned', 'Assigned', 'Working', 'Done'], '#d3e4e4')}
                {renderCheckboxGroup('Request Type', 'serviceRequestType', ['Equipment', 'Interpreter', 'Transportation', 'Maintenance'], '#f0e2cc')}
                {renderCheckboxGroup('Location', 'location', ['Imaging', 'Urgent Care', 'Phlebotomy', 'Pharmacy', 'Specialty', 'Hospital Wards'], '#e0f1e0')}
                {renderCheckboxGroup('Priority', 'priority', ['Low', 'Medium', 'High', 'Emergency'], '#fce2e2')}
                <details id="filter-dateRange" className="group open:mb-2">
                    <summary className="cursor-pointer px-2 py-1 bg-[#dee1f5] rounded-md font-medium">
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
                                value={filters.endDate}
                                onChange={handleDateChange}
                                className="w-full mt-1 p-1 border border-gray-300 rounded-md"
                            />
                        </label>
                    </div>
                </details>
            </div>
                <div className="flex flex-col items-center gap-2 pt-2">
                    <button
                        type="button"
                        onClick={applyFilters}
                        className="bg-[#1D2D24] hover:bg-[#213C2D] text-white px-4 py-2 rounded-md transition text-sm"
                    >
                        Apply Filters
                    </button>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="bg-[#e87b80] hover:bg-[#BE6D6F] text-white px-4 py-2 rounded-md transition text-sm"
                    >
                        Clear Filters
                    </button>
                </div>
        </div>
    );
};

export default RequestFilter;
