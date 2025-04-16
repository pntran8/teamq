import React from 'react';
import type {Request} from '../routes/RequestDashboard.tsx';
import {Button} from "../components/ui/Button.tsx";

interface RequestCardProps {
    request: Request;
    deleteCard: (id: number) => void;
}

const RequestCard: React.FC<RequestCardProps> = ({ request, deleteCard }) => {
    if (request.serviceRequestType === 'Equipment') {
        return (
            <div className="flex flex-row p-4 bg-white rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
                    <p>Status: {request.status}</p>
                    <p>Priority: {request.priority}</p>
                    <p>Location: {request.location}</p>
                    <p>Date: {new Date(request.date).toLocaleString()}</p>
                    <p>Service Type: {request.serviceRequestType}</p>
                    <p>Device: {request.EquipmentRequest?.device}</p>
                    <p>Quantity: {request.EquipmentRequest?.quantity}</p>
                    <p>Comments: {request.comments}</p>
                </div>
                <div className="w-1/4">
                    <Button
                        className={"bg-red-500 text-white"}
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                </div>
            </div>
        );
    }
    if (request.serviceRequestType === 'Interpreter') {
        return (
            <div className="flex flex-row p-4 bg-white rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
                    <p>Status: {request.status}</p>
                    <p>Priority: {request.priority}</p>
                    <p>Location: {request.location}</p>
                    <p>Date: {new Date(request.date).toLocaleString()}</p>
                    <p>Service Type: {request.serviceRequestType}</p>
                    <p>Language: {request.InterpreterRequest?.language}</p>
                    <p>Communication Mode: {request.InterpreterRequest?.commMode}</p>
                    <p>Comments: {request.comments}</p>
                </div>
                <div  className="w-1/4">
                        <Button
                            className={"bg-red-500 text-white"}
                            onClick={() => deleteCard(request.requestID!)}
                        >
                            Delete
                        </Button>
                </div>
            </div>
        );
    }
    if (request.serviceRequestType === 'Maintenance') {
        return (
            <div className="flex flex-row p-4 bg-white rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                    <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
                    <p>Status: {request.status}</p>
                    <p>Priority: {request.priority}</p>
                    <p>Location: {request.location}</p>
                    <p>Date: {new Date(request.date).toLocaleString()}</p>
                    <p>Service Type: {request.serviceRequestType}</p>
                    <p>Equipment: {request.MaintenanceRequest?.equipment}</p>
                    <p className="whitespace-nowrap">
                        Last Fixed: {request.MaintenanceRequest?.lastFixed ? new Date(request.MaintenanceRequest.lastFixed).toLocaleString() : 'Error'}
                    </p>
                    <p>Comments: {request.comments}</p>
                </div>
                <div className="w-1/4">
                    <Button
                        className={"bg-red-500 text-white "}
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                </div>
            </div>
        )
    }
    if (request.serviceRequestType === 'Transportation') {
        return (
            <div className="flex flex-wrap flex-row p-4 bg-white rounded-lg shadow-md mb-4">
                <div className="w-3/4">
                    <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
                    <p>Status: {request.status}</p>
                    <p>Priority: {request.priority}</p>
                    <p>Location: {request.location}</p>
                    <p>Date: {new Date(request.date).toLocaleString()}</p>
                    <p>Service Type: {request.serviceRequestType}</p>
                    <p className="whitespace-nowrap">
                        <p>Transportation Method: {request.TransportationRequest?.method}</p>
                    </p>
                    <p>Number of Patients: {request.TransportationRequest?.numPatients}</p>
                    <p>Comments: {request.comments}</p>
                </div>
                <div className="w-1/4">
                    <Button
                        className={"bg-red-500 text-white "}
                        onClick={() => deleteCard(request.requestID!)}
                    >
                        Delete
                    </Button>
                </div>
             </div>
        );
    }
}
export default RequestCard;