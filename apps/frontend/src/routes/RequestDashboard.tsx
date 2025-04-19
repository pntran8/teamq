import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { UserID } from "../components/UserID.tsx";
import { useAdminState } from "../components/IsAdmin.ts";
import { Button } from "../components/ui/Button.tsx";
import HomePageHeader from "../components/home-page-header.tsx";

type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance' | '';

export type Request = {
    requestID?: number;
    name: string;
    status: string;
    priority: string;
    location: string;
    date: string;
    serviceRequestType: RequestType;
    comments: string;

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
    const [open, setOpen] = useState<boolean>(false);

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
                        }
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
        EquipmentRequest: { device: '', quantity: 0 },
        InterpreterRequest: { language: '', commMode: '', customLanguage: '' },
        TransportationRequest: { method: '', numPatients: 0 },
        MaintenanceRequest: { equipment: '', lastFixed: '' },
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewRequest(prev => {
            const updatedRequest = { ...prev };
            switch (prev.serviceRequestType) {
                case 'Equipment':
                    updatedRequest.EquipmentRequest = {
                        device: name === 'device' ? value : prev.EquipmentRequest?.device ?? '',
                        quantity: name === 'quantity' ? Number(value) : prev.EquipmentRequest?.quantity ?? 0,
                    };
                    break;
                case 'Interpreter':
                    updatedRequest.InterpreterRequest = {
                        language: name === 'language' ? value : prev.InterpreterRequest?.language ?? '',
                        commMode: name === 'commMode' ? value : prev.InterpreterRequest?.commMode ?? '',
                        customLanguage: name === 'customLanguage' ? value : prev.InterpreterRequest?.customLanguage ?? '',
                    };
                    break;
                case 'Transportation':
                    updatedRequest.TransportationRequest = {
                        method: name === 'method' ? value : prev.TransportationRequest?.method ?? '',
                        numPatients: name === 'numPatients' ? Number(value) : prev.TransportationRequest?.numPatients ?? 0,
                    };
                    break;
                case 'Maintenance':
                    updatedRequest.MaintenanceRequest = {
                        equipment: name === 'equipment' ? value : prev.MaintenanceRequest?.equipment ?? '',
                        lastFixed: name === 'lastFixed' ? value : prev.MaintenanceRequest?.lastFixed ?? '',
                    };
                    break;
                default:
                    (updatedRequest as any)[name] = value;
            }
            return updatedRequest;
        });
    };

    const handleCloseForm = () => setOpen(false);

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        const commonFields = {
            name: newRequest.name,
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: userID,
        };

        let endpoint = 'http://localhost:3001';
        let fullForm = {};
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
                    language: newRequest.InterpreterRequest?.language === 'Other' ?
                        newRequest.InterpreterRequest?.customLanguage :
                        newRequest.InterpreterRequest?.language,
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
            method = 'PUT';
            (fullForm as any).requestID = newRequest.requestID;
        }

        const response = await fetch(endpoint, {
            method,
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

        setNewRequest({
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: '',
            comments: '',
            EquipmentRequest: { device: '', quantity: 0 },
            InterpreterRequest: { language: '', commMode: '', customLanguage: '' },
            TransportationRequest: { method: '', numPatients: 0 },
            MaintenanceRequest: { equipment: '', lastFixed: '' },
        });
        setOpen(false);
    };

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
        });
    };

    const editCard = (request: Request): void => {
        setNewRequest(request);
        setOpen(true);
    };

    return (
        <div className="min-h-screen p-6 bg-[#D2DDD8] flex flex-col gap-6">
            <HomePageHeader />
            <div className="max-h-3/4 flex flex-row">
                <div className="p-2 h-3/7 w-1/6 rounded-md bg-[#6A9091]">
                    <RequestFilter requests={requests} filteredRequests={filteredRequests} setFilteredRequests={setFilteredRequests} />
                </div>
                <div className="w-full">
                    <div className="rounded-md p-2 m-5 flex justify-between items-center mb-6 bg-[#6A9091]">
                        <h1 className="pl-5 text-3xl font-semibold text-black">Request Dashboard</h1>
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
                                    key={`${request?.requestID ?? 'req'}-${index}`}
                                    request={request}
                                    deleteCard={deleteCard}
                                    editCard={editCard}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RequestDashboard;
