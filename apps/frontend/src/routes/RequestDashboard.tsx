import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import RequestTable from '../components/RequestTable.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { UserID } from '../components/UserID';
import { useAdminState } from '../components/IsAdmin';
import HomePageHeader from '../components/contact_us_heading.tsx';
import {BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid,} from 'recharts';


export type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance' | 'Sanitation' | '';

export type Request = {
    requestID?: number;
    name: string;
    status: string;
    priority: string;
    location: string;
    date: string;
    serviceRequestType: RequestType;
    comments: string;
    requesterID: string;
    assignedEmpID: string;
    employee?: {
        eid: string;
        email: string;
        dept: string;
    };
    EquipmentRequest?: { device: string; quantity: number };
    InterpreterRequest?: { language: string; commMode: string; customLanguage?: string };
    TransportationRequest?: { method: string; numPatients: number };
    MaintenanceRequest?: { equipment: string; lastFixed: string };
    SanitationRequest?: { cleaningType: string; areaType: string };
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const [open, setOpen] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
    const [sortKey, setSortKey] = useState<keyof Request | ''>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [graphOpen, setGraphOpen] = useState(false);

    const userID = UserID();
    const isAdmin = useAdminState();

    useEffect(() => {
        if (isAdmin !== null) {
            const fetchRequests = async () => {
                const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        setRequests(data);
                        setFilteredRequests(data);
                    }
                }
            };
            fetchRequests();
        }
    }, [userID, isAdmin]);

    const sortRequests = (reqs: Request[]) => {
        if (!sortKey) return reqs;
        return [...reqs].sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];
            if (!aValue || !bValue) return 0;
            return sortOrder === 'asc'
                ? String(aValue).localeCompare(String(bValue))
                : String(bValue).localeCompare(String(aValue));
        });
    };

    const getDefaultRequest = (): Request => ({
        name: '',
        status: 'Unassigned',
        priority: '',
        location: '',
        date: '',
        serviceRequestType: '',
        comments: '',
        requesterID: userID || '',
        assignedEmpID: userID || '',
        EquipmentRequest: { device: '', quantity: 0 },
        InterpreterRequest: { language: '', commMode: '', customLanguage: '' },
        TransportationRequest: { method: '', numPatients: 0 },
        MaintenanceRequest: { equipment: '', lastFixed: '' },
        SanitationRequest: { cleaningType: '', areaType: '' },
    });

    const [newRequest, setNewRequest] = useState<Request>(getDefaultRequest());

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setNewRequest(prev => {
            const updatedRequest: Request = { ...prev };

            if (name === 'assignedEmpID') {
                updatedRequest.assignedEmpID = value;
                return updatedRequest;
            }

            switch (prev.serviceRequestType) {
                case 'Equipment':
                    if (name === 'device' || name === 'quantity') {
                        updatedRequest.EquipmentRequest = {
                            device: name === 'device' ? value : prev.EquipmentRequest?.device ?? '',
                            quantity: name === 'quantity' ? Number(value) : prev.EquipmentRequest?.quantity ?? 0,
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Interpreter':
                    if (['language', 'commMode', 'customLanguage'].includes(name)) {
                        updatedRequest.InterpreterRequest = {
                            language: name === 'language' ? value : prev.InterpreterRequest?.language ?? '',
                            commMode: name === 'commMode' ? value : prev.InterpreterRequest?.commMode ?? '',
                            customLanguage: name === 'customLanguage' ? value : prev.InterpreterRequest?.customLanguage ?? '',
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Transportation':
                    if (name === 'method' || name === 'numPatients') {
                        updatedRequest.TransportationRequest = {
                            method: name === 'method' ? value : prev.TransportationRequest?.method ?? '',
                            numPatients: name === 'numPatients' ? Number(value) : prev.TransportationRequest?.numPatients ?? 0,
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Maintenance':
                    if (name === 'equipment' || name === 'lastFixed') {
                        updatedRequest.MaintenanceRequest = {
                            equipment: name === 'equipment' ? value : prev.MaintenanceRequest?.equipment ?? '',
                            lastFixed: name === 'lastFixed' ? value : prev.MaintenanceRequest?.lastFixed ?? '',
                        };
                        return updatedRequest;
                    }
                    break;
                case 'Sanitation':
                    if (name === 'cleaningType' || name === 'areaType') {
                        updatedRequest.SanitationRequest = {
                            cleaningType: name === 'cleaningType' ? value : prev.SanitationRequest?.cleaningType ?? '',
                            areaType: name === 'areaType' ? value : prev.SanitationRequest?.areaType ?? '',
                        };
                        return updatedRequest;
                    }
                    break;
            }

            return {
                ...prev,
                [name]: value,
            };
        });
    };


    const handleCloseForm = () => {
        setNewRequest(getDefaultRequest());
        setOpen(false);
    }

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        const employeeID = newRequest.assignedEmpID || userID;
        const commonFields = {
            name: newRequest.name,
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID,
            ...(newRequest.requestID && { requestID: newRequest.requestID }),
        };

        let endpoint = 'http://localhost:3001';
        let fullForm: Record<string, unknown> = {};

        switch (newRequest.serviceRequestType) {
            case 'Equipment':
                endpoint += '/api/equipmentRequest';
                fullForm = { ...commonFields, ...newRequest.EquipmentRequest };
                break;
            case 'Interpreter':
                endpoint += '/api/interpreterRequest';
                fullForm = {
                    ...commonFields,
                    language: newRequest.InterpreterRequest?.language === 'Other'
                        ? newRequest.InterpreterRequest?.customLanguage
                        : newRequest.InterpreterRequest?.language,
                    commMode: newRequest.InterpreterRequest?.commMode,
                };
                break;
            case 'Transportation':
                endpoint += '/api/transportationRequest';
                fullForm = { ...commonFields, ...newRequest.TransportationRequest };
                break;
            case 'Maintenance':
                endpoint += '/api/maintenanceRequest';
                fullForm = { ...commonFields, ...newRequest.MaintenanceRequest };
                break;
            case 'Sanitation':
                endpoint += '/api/sanitationRequest';
                fullForm = { ...commonFields, ...newRequest.SanitationRequest };
                break;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fullForm),
        });

        if (response.ok) {
            const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`);
            if (res.ok) {
                const updated = await res.json();
                setRequests(updated);
                setFilteredRequests(updated);
            }
        }

        handleCloseForm();
    };

    const deleteCard = (id: number) => {
        fetch('/api/deleteRequest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestID: id }),
        }).then(res => {
            if (res.ok) {
                setRequests(prev => prev.filter(r => r.requestID !== id));
                setFilteredRequests(prev => prev.filter(r => r.requestID !== id));
            }
        });
    };

    const editCard = (req: Request) => {
        setNewRequest(req);
        setOpen(true);
    };

    const countNumOfEachStatus = () => {
        const counts = { Unassigned: 0, Assigned: 0, Working: 0, Done: 0 };

        filteredRequests.forEach((req) => {
            if (req.status in counts) {
                counts[req.status as keyof typeof counts]++;
            }
        });

        return [
            { status: 'Unassigned', count: counts.Unassigned },
            { status: 'Assigned', count: counts.Assigned },
            { status: 'Working', count: counts.Working },
            { status: 'Done', count: counts.Done },
        ];
    };

    const colors = (status: string) => {
        switch (status) {
            case 'Unassigned': return '#6C767DFF';
            case 'Assigned': return '#006FFFFF';
            case 'Working': return '#FFCD07FF';
            case 'Done': return '#28A757FF';
            default: return '#8884D8FF';
        }
    };

    return (
        <div className="h-screen p-0 bg-[#D2DDD8] flex flex-col gap-6 overflow-hidden">
            <div className="py-2 mt-0 pt-0">
                <HomePageHeader />
            </div>

            <div className="flex items-center justify-between px-2 relative">
                <div className="flex gap-2 items-center">
                    <div className="relative">
                        <button
                            onClick={() => setFilterOpen(prev => !prev)}
                            className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition"
                        >
                            {filterOpen ? 'Close Filters' : 'Filter'}
                        </button>

                        {filterOpen && (
                            <div className="absolute mt-2 z-50 w-64 max-h-[80vh] overflow-y-auto bg-white rounded-lg shadow-lg p-4">
                                <RequestFilter
                                    requests={requests}
                                    filteredRequests={filteredRequests}
                                    setFilteredRequests={setFilteredRequests}
                                    closeFilter={() => setFilterOpen(false)}
                                />
                            </div>
                        )}
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => setGraphOpen(prev => !prev)}
                            className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition"
                        >
                            {graphOpen ? 'Close Graphs' : 'Graphs'}
                        </button>
                        {graphOpen && (
                            <div className="absolute mt-2 z-50 w-80 bg-white rounded-lg shadow-lg p-4">
                                <div className="h-60 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={countNumOfEachStatus()}
                                            layout="horizontal"
                                            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="status" tick={{ fontSize: 12 }} height={40} interval={0} />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip />
                                            <Bar dataKey="count" name="Status Count" minPointSize={3}>
                                                {countNumOfEachStatus().map((element, num) => (
                                                    <Cell key={`cell-${num}`} fill={colors(element.status)} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => setViewMode('card')}
                        className={`px-4 py-2 rounded-md ${viewMode === 'card' ? 'bg-[#6d9396]' : 'bg-[#1D2D24]'} text-white`}
                    >
                        Card View
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-4 py-2 rounded-md ${viewMode === 'table' ? 'bg-[#6d9396]' : 'bg-[#1D2D24]'} text-white`}
                    >
                        Table View
                    </button>
                </div>


                <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                    <DialogPrimitive.Trigger className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition">
                        Create New Request
                    </DialogPrimitive.Trigger>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
                    <DialogPrimitive.Content onEscapeKeyDown={handleCloseForm} className="fixed z-50 inset-0 flex items-center justify-center p-4">
                        <RequestForm
                            newRequest={newRequest}
                            handleInputChange={handleInputChange}
                            handleSubmitForm={handleSubmitForm}
                            handleCloseForm={handleCloseForm}
                        />
                        <DialogPrimitive.Close/>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Root>
            </div>

            <div className="px-2 text-2xl font-semibold text-black">Request Dashboard</div>

            <div className="m-2 mb-4 bg-white rounded-md overflow-y-scroll overflow-x-auto">
                {viewMode === 'card' ? (
                    <div className="grid grid-cols-3 gap-4 p-4">
                        {sortRequests(filteredRequests).map((request, index) => (
                            <RequestCard
                                key={`${request?.requestID ?? 'req'}-${index}`}
                                request={request}
                                deleteCard={deleteCard}
                                setOpen={setOpen}
                                setNewRequest={setNewRequest}
                            />
                        ))}
                    </div>
                ) : (
                    <RequestTable
                        requests={sortRequests(filteredRequests)}
                        deleteCard={deleteCard}
                        editCard={editCard}
                        sortKey={sortKey}
                        sortOrder={sortOrder}
                        setSortKey={setSortKey}
                        setSortOrder={setSortOrder}
                    />
                )}
            </div>
        </div>
    );
};

export default RequestDashboard;
