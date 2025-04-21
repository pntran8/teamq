import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';
import RequestFilter from '../components/RequestFilter';
import RequestTable from '../components/RequestTable';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { UserID } from '../components/UserID';
import { useAdminState } from '../components/IsAdmin';
import HomePageHeader from '../components/home-page-header';

export type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance' | '';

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
    
    EquipmentRequest?: { device: string; quantity: number };
    InterpreterRequest?: { language: string; commMode: string; customLanguage?: string };
    TransportationRequest?: { method: string; numPatients: number };
    MaintenanceRequest?: { equipment: string; lastFixed: string };
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const userID = UserID();
    const isAdmin = useAdminState();
    const [open, setOpen] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

    useEffect(() => {
        if (isAdmin !== null) {
            const fetchRequests = async () => {
                try {
                    const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) {
                            setRequests(data);
                            setFilteredRequests(data);
                            //setHasFetched(true);
                        } else {
                            console.warn('Unexpected response:', data);
                        }
                    } else {
                        console.error('Fetch failed');
                    }
                } catch (err) {
                    console.error('Fetch error:', err);
                }
            };
            fetchRequests();
        }
    }, [userID, isAdmin]);

    const [newRequest, setNewRequest] = useState<Request>({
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
    });

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setNewRequest(prev => {
            const updatedRequest: Request = { ...prev };
            console.log("name: ", name);
            console.log("value: ", value);
            console.log("updated req before update: ", updatedRequest);

            if (name === 'assignedEmpID') {
                console.log("Setting assignedEmpID to:", value);
                return {
                    ...prev,
                    assignedEmpID: value
                };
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
            }

            console.log("???? : ", {
                ...prev,
                [name]: value,
            });

            return {
                ...prev,
                [name]: value,
            };
        });
    };
    
    function getDefaultRequest(): Request {
        return {
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: 'Equipment',
            comments: '',
            requesterID: '',
            assignedEmpID: '',
            EquipmentRequest: {
                device: '',
                quantity: 0,
            },
            InterpreterRequest: {
                language: '',
                commMode: '',
                customLanguage: '',
            },
            TransportationRequest: {
                method: '',
                numPatients: 0,
            },
            MaintenanceRequest: {
                equipment: '',
                lastFixed: '',
            },
        };
    }

    const handleCloseForm = () => {
        setOpen(false);
    };

    useEffect(() => {
        if (!open) {
            setNewRequest(getDefaultRequest());
        }
    }, [open]);

    const handleSubmitForm = async (e: React.FormEvent) => {
        //console.log("hello????")
        e.preventDefault();
        console.log("--------- assigned employee id: ", newRequest.assignedEmpID);

        const employeeID = newRequest.assignedEmpID ? newRequest.assignedEmpID : userID;
        console.log("employee id is: ", employeeID);
        const commonFields = {
            name: newRequest.name,
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: employeeID,
            ...(newRequest.requestID && { requestID: newRequest.requestID }),
        };

        let endpoint = 'http://localhost:3001';
        let fullForm: Record<string, unknown> = {};
        let method = 'POST';

        switch (newRequest.serviceRequestType) {
            case 'Equipment':
                endpoint += '/api/equipmentRequest';
                fullForm = {
                    ...commonFields,
                    device: newRequest.EquipmentRequest?.device,
                    quantity: newRequest.EquipmentRequest?.quantity,
                };
                break;
            case 'Interpreter':
                endpoint += '/api/interpreterRequest';
                fullForm = {
                    ...commonFields,
                    language:
                        newRequest.InterpreterRequest?.language === 'Other'
                            ? newRequest.InterpreterRequest?.customLanguage
                            : newRequest.InterpreterRequest?.language,
                    commMode: newRequest.InterpreterRequest?.commMode,
                };
                break;
            case 'Transportation':
                endpoint += '/api/transportationRequest';
                fullForm = {
                    ...commonFields,
                    method: newRequest.TransportationRequest?.method,
                    numPatients: newRequest.TransportationRequest?.numPatients,
                };
                break;
            case 'Maintenance':
                endpoint += '/api/maintenanceRequest';
                fullForm = {
                    ...commonFields,
                    equipment: newRequest.MaintenanceRequest?.equipment,
                    lastFixed: newRequest.MaintenanceRequest?.lastFixed,
                };
                break;
        }

        if (newRequest.requestID) {
            fullForm = { ...fullForm, requestID: newRequest.requestID };
            method = 'PUT';
        }

        const response = await fetch(endpoint, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(fullForm),
        });
        console.log("response is: ", response);

        if (response.ok) {
            const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`);
            if (res.ok) {
                const updated = await res.json();
                setRequests(updated);
                setFilteredRequests(updated);
            }
        }

        setNewRequest({
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: '',
            comments: '',
            requesterID: '',
            assignedEmpID: '',
            
            EquipmentRequest: { device: '', quantity: 0 },
            InterpreterRequest: { language: '', commMode: '', customLanguage: '' },
            TransportationRequest: { method: '', numPatients: 0 },
            MaintenanceRequest: { equipment: '', lastFixed: '' },
        });
        setOpen(false);
    };

    
    /*Card functions*/
    const deleteCard = (requestID: number): void => {
        fetch('/api/deleteRequest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestID }),
        }).then(response => {
            if (response.ok) {
                setRequests(prev => prev.filter(r => r.requestID !== requestID));
                setFilteredRequests(prev => prev.filter(r => r.requestID !== requestID));
            }
                console.log('Request deleted successfully');
                setRequests(prev => prev.filter(req => req.requestID !== requestID));
                setFilteredRequests(prev => prev.filter(req => req.requestID !== requestID));
            })
            .catch((error) => {
                console.error('Error deleting card:', error);
        });
    };

    return (
        <div className="min-h-screen bg-[#D2DDD8] p-4 flex flex-col gap-4 relative">
            <HomePageHeader />

            <div className="flex items-center justify-between px-2">
                <div className="flex gap-4 items-start relative">
                    <div className="relative">
                        <button
                            onClick={() => setFilterOpen(prev => !prev)}
                            className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition"
                        >
                            {filterOpen ? 'Close Filters' : 'Filter'}
                        </button>
                        {filterOpen && (
                            <div className="absolute mt-2 z-50 w-64 bg-white rounded-lg shadow-lg p-4">
                                <RequestFilter
                                    requests={requests}
                                    filteredRequests={filteredRequests}
                                    setFilteredRequests={setFilteredRequests}
                                    closeFilter={() => setFilterOpen(false)}
                                />
                    <RequestFilter
                        requests={requests}
                        filteredRequests={filteredRequests}
                        setFilteredRequests={setFilteredRequests}
                        closeFilter={function (): void {
                            throw new Error('Function not implemented.');
                        }}
                    />
                </div>
                {/* Main Content */}
                <div className="w-full ">
                    <div className="rounded-md p-2 m-5 flex justify-between items-center mb-6 bg-[#6A9091]">
                        <h1 className="pl-5 text-3xl font-semibold text-black">
                            Request Dashboard
                        </h1>
                        <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                            <DialogPrimitive.Trigger className="px-4 py-2 bg-black text-white rounded-md hover:bg-[#35408f] transition">
                                Create New Request
                            </DialogPrimitive.Trigger>
                            <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50" />
                            <DialogPrimitive.Content className="h-full fixed inset-0 flex items-center justify-center">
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
                    <div className="m-5 h-4/7 bg-[#FFFFFF] rounded-md overflow-y-scroll">
                        <div className="grid grid-cols-3 gap-6 p-5">
                            {filteredRequests.map((request, index) => (
                                <RequestCard
                                    key={`${request?.requestID ?? 'req'}-${request?.name ?? index}`}
                                    request={request}
                                    deleteCard={deleteCard}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => setViewMode('card')}
                        className={`px-4 py-2 rounded-md ${viewMode === 'card' ? 'bg-[#6d9396] text-white' : 'bg-[#1D2D24] border text-white'}`}
                    >
                        Card View
                    </button>

                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-4 py-2 rounded-md ${viewMode === 'table' ? 'bg-[#6d9396] text-white' : 'bg-[#1D2D24] border text-white'}`}
                    >
                        Table View
                    </button>
                </div>

                <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                    <DialogPrimitive.Trigger className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition">
                        Create New Request
                    </DialogPrimitive.Trigger>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
                    <DialogPrimitive.Content className="fixed z-50 inset-0 flex items-center justify-center p-4">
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

            <div className="px-2 text-2xl font-semibold text-black">Request Dashboard</div>

            <div className="m-2 bg-white rounded-md overflow-y-scroll h-[75vh]">
                {viewMode === 'card' ? (
                    <div className="grid grid-cols-3 gap-4 p-4">
                        {filteredRequests.map((request, index) => (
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
                    <RequestTable requests={filteredRequests} deleteCard={deleteCard} editCard={editCard} />
                )}
            </div>
        </div>
    );
};

export default RequestDashboard;
