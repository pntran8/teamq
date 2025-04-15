import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {UserID} from "../components/UserID.tsx";
import {useAdminState} from "../components/IsAdmin.ts";
import {Link} from "react-router-dom";
import {Button} from "../components/button.tsx";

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

    EquipmentRequest?: {
        device: string;
        quantity: number;
    };

    InterpreterRequest?: {
        language: string;
        commMode: string;
        customLanguage?: string;
    };

    TransportationRequest?: {
        method: string;
        numPatients: number;
    };

    MaintenanceRequest?: {
        equipment: string;
        lastFixed: string;
    };
};

export type EquipmentRequest = {
    device?: string;
    quantity?: string;
}

export type InterpreterRequest = {
    language?: string;
    commMode?: string;
    customLanguage?: string;
}

export type TransportationRequest = {
    //Transportation
    method?: string;
    numPatients?: string;

}

export type MaintenanceRequest = {
    equipment?: string;
    lastFixed?: string;
}

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const rawUserID = UserID(); // assumed to be a string
    const rawIsAdmin = useAdminState(); // assumed to be initially undefined/null/false before resolving
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    console.log("raw is admin BEFORE useeffect: ", rawIsAdmin);

    const [hasFetched, setHasFetched] = useState(false);

    useEffect(() => {
        if (rawIsAdmin !== null) {
            console.log("resolved rawIsAdmin:", rawIsAdmin);
            setIsAdmin(rawIsAdmin);
        }
    }, [rawIsAdmin]);

// Only fetch when isAdmin is resolved
    useEffect(() => {
        if ((rawIsAdmin !== null)) {
            console.log("raw user id", rawUserID);
            const fetchRequests = async () => {
                try {
                    const res = await fetch(`/api/serviceRequest?isAdmin=${rawIsAdmin}&eid=${rawUserID}`, {
                        method: 'GET',
                        headers: {'Content-Type': 'application/json'},
                    });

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
            setHasFetched(true);
        }
    }, [rawUserID, rawIsAdmin, hasFetched]);

    const [newRequest, setNewRequest] = useState<Request>({
        name: '',
        status: '',
        priority: '',
        location: '',
        date: '',
        serviceRequestType: '',
        comments: '',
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
    });

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setNewRequest(prev => {
            const updatedRequest: Request = { ...prev };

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

            return {
                ...prev,
                [name]: value,
            };
        });
    };

    const [open, setOpen] = useState<boolean>();

    const handleCloseForm = () =>{
        setOpen(false);
    }

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();


        const commonFields = {
            name: newRequest.name,
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: rawUserID,
        };

        let endpoint = 'http://localhost:3001';
        let fullForm = {};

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
                    language: newRequest.InterpreterRequest?.language === 'Other' ? newRequest.InterpreterRequest?.customLanguage : newRequest.InterpreterRequest?.language,
                    commMode: newRequest.InterpreterRequest?.commMode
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
        console.log("full form: ", fullForm);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fullForm),
        });
        console.log("response is: ", response);

        if (response.ok) {
            const serviceRes = await fetch(`/api/serviceRequest?isAdmin=${rawIsAdmin}&eid=${rawUserID}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });
        if (serviceRes.ok) {
                const updatedRequests= await serviceRes.json();
                setRequests(updatedRequests);
                setFilteredRequests(updatedRequests);
            }
        }

        setNewRequest({
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: 'Equipment',
            comments: '',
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
        });
        setOpen(false);
    };

    /*Functions that deal with filters*/
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);

    /*Card functions*/
    const deleteCard = (requestID: number): void => {
        fetch('/api/deleteRequest', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ requestID }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to delete Request');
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
        <div className="min-h-screen p-6 bg-[#f4f5f7] flex gap-6">
            {/* Sidebar Filters */}
            <div className="flex flex-col gap-6">
                <Link to={"/"}>
                    <Button className="bg-[#0000FF] text-white">
                        Back
                    </Button>
                </Link>
                <RequestFilter requests={requests} filteredRequests={filteredRequests} setFilteredRequests={setFilteredRequests}/>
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
                <div className=" grid grid-cols-3 gap-6">
                    {filteredRequests.map((request, index) => (
                        <RequestCard
                            key={`${request?.requestID ?? 'req'}-${request?.name ?? index}`}
                            request={request} deleteCard={deleteCard}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RequestDashboard;
