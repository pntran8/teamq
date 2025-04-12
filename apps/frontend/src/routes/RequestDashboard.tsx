import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';

type Request = {
    id: number;
    name: string;
    status: string;
    device: string;
    language: string;
    serviceRequestType: string;
    date: string;
    assignedTo: string;
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [newRequest, setNewRequest] = useState<Request>({
        id: 0,
        name: '',
        status: 'pending',
        device: '',
        language: '',
        serviceRequestType: '',
        date: '',
        assignedTo: ''
    });

    const [filters, setFilters] = useState({
        status: [] as string[],
        serviceRequestType: [] as string[],
        assignedTo: [] as string[],
        startDate: '',
        endDate: ''
    });

    const uniqueAssignees = Array.from(new Set(requests.map(r => r.assignedTo).filter(Boolean)));

    useEffect(() => {
        const savedRequests: Request[] = JSON.parse(localStorage.getItem('requests') || '[]');
        setRequests(savedRequests);
        setFilteredRequests(savedRequests);
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, requests]);

    const handleCreateRequest = () => setShowForm(true);

    const handleSubmitForm = (e: React.FormEvent) => {
        e.preventDefault();
        const updatedRequest = { ...newRequest, id: Date.now() };
        const updatedRequests = [...requests, updatedRequest];
        localStorage.setItem('requests', JSON.stringify(updatedRequests));
        setRequests(updatedRequests);
        setShowForm(false);
        setNewRequest({
            id: 0,
            name: '',
            status: 'pending',
            device: '',
            language: '',
            serviceRequestType: '',
            date: '',
            assignedTo: ''
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setNewRequest({
            ...newRequest,
            [e.target.name]: e.target.value
        });
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, checked } = e.target;
        setFilters((prev) => {
            const prevValues = prev[name as keyof typeof prev] as string[];
            const updatedValues = checked
                ? [...prevValues, value]
                : prevValues.filter((v) => v !== value);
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
            assignedTo: [],
            startDate: '',
            endDate: ''
        });
    };

    const applyFilters = () => {
        let filtered = [...requests];

        if (filters.status.length) {
            filtered = filtered.filter((r) => filters.status.includes(r.status));
        }
        if (filters.serviceRequestType.length) {
            filtered = filtered.filter((r) => filters.serviceRequestType.includes(r.serviceRequestType));
        }
        if (filters.assignedTo.length) {
            filtered = filtered.filter((r) => filters.assignedTo.includes(r.assignedTo));
        }
        if (filters.startDate) {
            filtered = filtered.filter((r) => new Date(r.date) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            filtered = filtered.filter((r) => new Date(r.date) <= new Date(filters.endDate));
        }

        setFilteredRequests(filtered);
    };

    return (
        <div className="min-h-screen p-6 bg-[#f4f5f7] flex gap-6">
            {/* Sidebar Filters */}
            <div className="w-full md:w-1/4 bg-white rounded-lg shadow-md p-4">
                <h2 className="text-xl font-semibold text-[#1A3C7E] mb-4">Filters</h2>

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
                                    checked={filters.status.includes(status)}
                                    onChange={handleCheckboxChange}
                                    className="mr-2"
                                />
                                {status}
                            </label>
                        ))}
                    </div>
                </details>

                {/* Type */}
                <details className="mb-4">
                    <summary className="cursor-pointer font-medium text-gray-700">Service Type</summary>
                    <div className="mt-2 space-y-1">
                        {['Medical', 'Interpreter'].map((type) => (
                            <label key={type} className="block text-sm">
                                <input
                                    type="checkbox"
                                    name="serviceRequestType"
                                    value={type}
                                    checked={filters.serviceRequestType.includes(type)}
                                    onChange={handleCheckboxChange}
                                    className="mr-2"
                                />
                                {type}
                            </label>
                        ))}
                    </div>
                </details>

                {/* Assigned To */}
                <details className="mb-4">
                    <summary className="cursor-pointer font-medium text-gray-700">Assigned To</summary>
                    <div className="mt-2 space-y-1">
                        {uniqueAssignees.map((person) => (
                            <label key={person} className="block text-sm">
                                <input
                                    type="checkbox"
                                    name="assignedTo"
                                    value={person}
                                    checked={filters.assignedTo.includes(person)}
                                    onChange={handleCheckboxChange}
                                    className="mr-2"
                                />
                                {person}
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

            {/* Main Content */}
            <div className="w-full">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-semibold text-[#1A3C7E]">Request Dashboard</h1>
                    <button
                        onClick={handleCreateRequest}
                        className="px-4 py-2 bg-[#1A3C7E] text-white rounded-md hover:bg-[#35408f] transition"
                    >
                        Create New Request
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRequests.map((request) => (
                        <RequestCard key={request.id} request={request} />
                    ))}
                </div>

                {showForm && (
                    <RequestForm
                        newRequest={newRequest}
                        handleInputChange={handleInputChange}
                        handleSubmitForm={handleSubmitForm}
                    />
                )}
            </div>
        </div>
    );
};

export default RequestDashboard;
