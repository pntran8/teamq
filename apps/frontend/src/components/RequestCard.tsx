import React from 'react';
import type {Request} from '../routes/RequestDashboard.tsx';
import {Button} from "./ui/Button.tsx";
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useState } from 'react';
import RequestForm from './RequestForm';

interface RequestCardProps {
    request: Request;
    deleteCard: (id: number) => void;
    setOpen: (open: boolean) => void;
    setNewRequest: (request: Request) => void;
}

const RequestCard: React.FC<RequestCardProps> = ({ request, deleteCard, setOpen, setNewRequest }) => {
    function editCard() {
        setNewRequest(request); // This populates the form with the selected request
        setOpen(true);          // This opens the dialog
    }


    if (request.serviceRequestType === 'Equipment') {
        return (
            <div className="flex flex-row p-4 bg-[#9BB8B9] rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                    <h3 className="text-xl font-semibold text-black">{request.name}</h3>
                    <p className="text-gray-700 ">Status: {request.status}</p>
                    <p className="text-gray-700 ">Priority: {request.priority}</p>
                    <p className="text-gray-700 ">Location: {request.location}</p>
                    <p className="text-gray-700 ">Date: {new Date(request.date).toLocaleString()}</p>
                    <p className="text-gray-700 ">Service Type: {request.serviceRequestType}</p>
                    <p className="text-gray-700 ">Device: {request.EquipmentRequest?.device}</p>
                    <p className="text-gray-700 ">Quantity: {request.EquipmentRequest?.quantity}</p>
                    <p className="text-gray-700 ">Comments: {request.comments}</p>
                </div>

                <div className="w-1/4 flex flex-col items-end gap-2">
                    <Button
                        className="bg-[#CB8A8B] text-white hover:bg-[#BE6D6F]"
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                    <Button
                        className="bg-[#4C6C78] text-white hover:bg-[#3F5A64]"
                        onClick={editCard}
                    >
                        Edit
                    </Button>
                </div>
            </div>
        );
    }
    if (request.serviceRequestType === 'Interpreter') {
        return (
            <div className="flex flex-row p-4 bg-[#9BB8B9] rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                <h3 className="text-xl font-semibold text-black">{request.name}</h3>
                    <p className="text-gray-700 ">Status: {request.status}</p>
                    <p className="text-gray-700 ">Priority: {request.priority}</p>
                    <p className="text-gray-700 ">Location: {request.location}</p>
                    <p className="text-gray-700 ">Date: {new Date(request.date).toLocaleString()}</p>
                    <p className="text-gray-700 ">Service Type: {request.serviceRequestType}</p>
                    <p className="text-gray-700 ">Language: {request.InterpreterRequest?.language}</p>
                    <p className="text-gray-700 ">Communication Mode: {request.InterpreterRequest?.commMode}</p>
                    <p className="text-gray-700 ">Comments: {request.comments}</p>
                </div>
                <div className="w-1/4 flex flex-col items-end gap-2">
                    <Button
                        className="bg-[#CB8A8B] text-white hover:bg-[#BE6D6F]"
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                    <Button
                        className="bg-[#4C6C78] text-white hover:bg-[#3F5A64]"
                        onClick={editCard}
                    >
                        Edit
                    </Button>
                </div>
            </div>
        );
    }
    if (request.serviceRequestType === 'Maintenance') {
        return (
            <div className="flex flex-row p-4 bg-[#9BB8B9] rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                    <h3 className="text-xl font-semibold text-black">{request.name}</h3>
                    <p className="text-gray-700 ">Status: {request.status}</p>
                    <p className="text-gray-700 ">Priority: {request.priority}</p>
                    <p className="text-gray-700 ">Location: {request.location}</p>
                    <p className="text-gray-700 ">Date: {new Date(request.date).toLocaleString()}</p>
                    <p className="text-gray-700 ">Service Type: {request.serviceRequestType}</p>
                    <p className="text-gray-700 ">Equipment: {request.MaintenanceRequest?.equipment}</p>
                    <p className="whitespace-nowrap text-gray-700">
                        Last Fixed: {request.MaintenanceRequest?.lastFixed ? new Date(request.MaintenanceRequest.lastFixed).toLocaleString() : 'Error'}
                    </p>
                    <p className="text-gray-700 ">Comments: {request.comments}</p>
                </div>
                <div className="w-1/4 flex flex-col items-end gap-2">
                    <Button
                        className="bg-[#CB8A8B] text-white hover:bg-[#BE6D6F]"
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                    <Button
                        className="bg-[#4C6C78] text-white hover:bg-[#3F5A64]"
                        onClick={editCard}
                    >
                        Edit
                    </Button>
                </div>
            </div>
        )
    }
    if (request.serviceRequestType === 'Transportation') {
        return (
            <div className="flex flex-wrap flex-row p-4 bg-[#9BB8B9] rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                    <h3 className="text-xl font-semibold text-black">{request.name}</h3>
                    <p className="text-gray-700 ">Status: {request.status}</p>
                    <p className="text-gray-700 ">Priority: {request.priority}</p>
                    <p className="text-gray-700 ">Location: {request.location}</p>
                    <p className="text-gray-700 ">Date: {new Date(request.date).toLocaleString()}</p>
                    <p className="text-gray-700 ">Service Type: {request.serviceRequestType}</p>
                    <p className="whitespace-nowrap text-gray-700">
                        <p className="text-gray-700 ">Transportation Method: {request.TransportationRequest?.method}</p>
                    </p>
                    <p className="text-gray-700 ">Number of Patients: {request.TransportationRequest?.numPatients}</p>
                    <p className="text-gray-700 ">Comments: {request.comments}</p>
                </div>
                <div className="w-1/4 flex flex-col items-end gap-2">
                    <Button
                        className="bg-[#CB8A8B] text-white hover:bg-[#BE6D6F]"
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                    <Button
                        className="bg-[#4C6C78] text-white hover:bg-[#3F5A64]"
                        onClick={editCard}
                    >
                        Edit
                    </Button>
                </div>
             </div>
        );
    }
}
export default RequestCard;