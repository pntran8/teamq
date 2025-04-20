import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {UserID} from "../components/UserID.tsx";
import {useAdminState} from "../components/IsAdmin.ts";
import {Link} from "react-router-dom";
import {Button} from "../components/ui/Button.tsx";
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
    requesterID: string;
    assignedEmpID: string;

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
    const userID = UserID();
    const isAdmin = useAdminState();
    console.log("is admin BEFORE useeffect: ", isAdmin);

    //const [hasFetched, setHasFetched] = useState(false);

    useEffect(() => {
        if (isAdmin !== null) {
            console.log("resolved IsAdmin:", isAdmin) ;
        }
    }, [isAdmin]);

    useEffect(() => {
        if ((isAdmin !== null)) {
            console.log(" user id", userID);
            const fetchRequests = async () => {
                try {
                    const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`, {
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
            //setHasFetched(true);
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

    const [open, setOpen] = useState<boolean>(false);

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
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(fullForm),
        });
        console.log("response is: ", response);

        if (response.ok) {
            const serviceRes = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`, {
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
        <div className="min-h-screen p-6 bg-[#D2DDD8] flex flex-col gap-6">
            <HomePageHeader />
            <div className="max-h-3/4 flex flex-row">
                {/* Sidebar Filters */}
                <div className="p-2 h-3/7 w-1/6 rounded-md bg-[#6A9091]">
                    <RequestFilter requests={requests} filteredRequests={filteredRequests} setFilteredRequests={setFilteredRequests}/>
                </div>
                {/* Main Content */}
                <div className="w-full ">
                    <div className="rounded-md p-2 m-5 flex justify-between items-center mb-6 bg-[#6A9091]">
                        <h1 className="pl-5 text-3xl font-semibold text-black">Request Dashboard</h1>
                        <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                            <DialogPrimitive.Trigger className="px-4 py-2 bg-black text-white rounded-md hover:bg-[#35408f] transition">
                                Create New Request
                            </DialogPrimitive.Trigger>
                            <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50"/>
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
                                    setOpen={setOpen}
                                    setNewRequest={setNewRequest}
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
