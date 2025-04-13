import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';

type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance';

export type Request = {
    id: number;
    name: string;
    status: string;
    priority: string;
    location: string;
    date: string;
    serviceRequestType: RequestType;
    comments: string;

    //Equipment
    device?: string;
    quantity?: string;

    //Interpreter
    language?: string;
    commMode?: string;

    //Transportation
    method?: string;
    numPatients?: string;

    //Maintenance
    equipment?: string;
    lastFixed?: string;
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);

    const [newRequest, setNewRequest] = useState<Request>({
        id: 0,
        name: '',
        status: 'Unassigned',
        priority: '',
        location: '',
        date: '',
        serviceRequestType: 'Equipment',
        comments: '',

        device: '',
        quantity: '',
        language: '',
        commMode: '',
        method: '',
        numPatients: '',
        equipment: '',
        lastFixed: '',
    });

    const [filters, setFilters] = useState({
        status: [] as string[],
        serviceRequestType: [] as string[],
        assignedTo: [] as string[],
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        const savedRequests: Request[] = JSON.parse(localStorage.getItem('requests') || '[]');
        setRequests(savedRequests);
        setFilteredRequests(savedRequests);
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, requests]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewRequest({ ...newRequest, [name]: value });
    };

    const [open, setOpen] = useState<boolean>();

    const handleCloseForm = () =>{
        setOpen(false);
    }

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();

        const commonFields = {
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: 1,
        };

        let endpoint = '';
        let fullForm = {};

        switch (newRequest.serviceRequestType) {
            case 'Equipment':
                endpoint = '/api/equipmentRequest';
                fullForm = {
                    ...commonFields,
                    device: newRequest.device,
                    quantity: newRequest.quantity,
                };
                break;
            case 'Interpreter':
                endpoint = '/api/interpreterRequest';
                fullForm = {
                    ...commonFields,
                    language: newRequest.language,
                    commMode: newRequest.commMode,
                };
                break;
            case 'Transportation':
                endpoint = '/api/transportationRequest';
                fullForm = {
                    ...commonFields,
                    method: newRequest.method,
                    numPatients: newRequest.numPatients,
                };
                break;
            case 'Maintenance':
                endpoint = '/api/maintenanceRequest';
                fullForm = {
                    ...commonFields,
                    equipment: newRequest.equipment,
                    lastFixed: newRequest.lastFixed,
                };
                break;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fullForm),
        });

        if (response.ok) {
            const saved = await response.json();
            setRequests([...requests, saved]);
        }

        setNewRequest({
            id: 0,
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: 'Equipment',
            comments: '',
            device: '',
            quantity: '',
            language: '',
            commMode: '',
            method: '',
            numPatients: '',
            equipment: '',
            lastFixed: '',
        });
        setOpen(false);
        console.log("Submitted Request");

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
                        {['Equipment', 'Interpreter'].map((type) => (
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
                    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                        <DialogPrimitive.Trigger className="px-4 py-2 bg-[#1A3C7E] text-white rounded-md hover:bg-[#35408f] transition">
                            Create New Request
                        </DialogPrimitive.Trigger>
                        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50"/>
                        <DialogPrimitive.Content className="fixed inset-0 flex items-center justify-center">
                            <RequestForm
                                newRequest={newRequest}
                                handleInputChange={handleInputChange}
                                handleSubmitForm={handleSubmitForm}
                                handleCloseForm={handleCloseForm}
                            />
                            <DialogPrimitive.Close />
                        </DialogPrimitive.Content>
                    </DialogPrimitive.Root>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRequests.map((request) => (
                        <RequestCard key={`${request.id}-${request.name}`} request={request} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RequestDashboard;
