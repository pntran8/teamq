import React from 'react';
import type { Request } from '../routes/RequestDashboard.tsx';
import { Button } from './ui/Button.tsx';
import { Pencil, Trash2 } from 'lucide-react';

interface RequestCardProps {
    request: Request;
    deleteCard: (id: number) => void;
    setOpen: (open: boolean) => void;
    setNewRequest: (request: Request) => void;
}

const RequestCard: React.FC<RequestCardProps> = ({ request, deleteCard, setOpen, setNewRequest }) => {
    const CommonFields = (
        <>
            <h3 className="text-xl font-semibold text-black">{request.name}</h3>
            <p className="text-gray-700">Status: {request.status}</p>
            <p className="text-gray-700">Priority: {request.priority}</p>
            <p className="text-gray-700">Location: {request.location}</p>
            <p className="text-gray-700">Date: {new Date(request.date).toLocaleString()}</p>
            <p className="text-gray-700">Service Type: {request.serviceRequestType}</p>
            <p className="text-gray-700">Comments: {request.comments}</p>
        </>
    );

    function editCard() {
        setNewRequest(request);
        setOpen(true);
    }

    const ActionButtons = (
        <div className="flex gap-2 mt-4">
            <Button
                className="flex items-center gap-1 bg-[#E97982] text-white hover:bg-[#BE6D6F]"
                onClick={() => deleteCard(request.requestID!)}
            >
                <Trash2 size={16} />
                Delete
            </Button>
            <Button
                className="flex items-center gap-1 bg-[#35408f] text-white hover:bg-[#2a326e]"
                onClick={editCard}
            >
                <Pencil size={16} />
                Edit
            </Button>
        </div>
    );

    const renderDetails = () => {
        switch (request.serviceRequestType) {
            case 'Equipment':
                return (
                    <>
                        <p className="text-gray-700">Device: {request.EquipmentRequest?.device}</p>
                        <p className="text-gray-700">Quantity: {request.EquipmentRequest?.quantity}</p>
                    </>
                );
            case 'Interpreter':
                return (
                    <>
                        <p className="text-gray-700">Language: {request.InterpreterRequest?.language}</p>
                        <p className="text-gray-700">Communication Mode: {request.InterpreterRequest?.commMode}</p>
                    </>
                );
            case 'Maintenance':
                return (
                    <>
                        <p className="text-gray-700">Equipment: {request.MaintenanceRequest?.equipment}</p>
                        <p className="text-gray-700">
                            Last Fixed:{' '}
                            {request.MaintenanceRequest?.lastFixed
                                ? new Date(request.MaintenanceRequest.lastFixed).toLocaleString()
                                : 'N/A'}
                        </p>
                    </>
                );
            case 'Transportation':
                return (
                    <>
                        <p className="text-gray-700">Method: {request.TransportationRequest?.method}</p>
                        <p className="text-gray-700">Number of Patients: {request.TransportationRequest?.numPatients}</p>
                    </>
                );
        }
    };

    return (
        <div className="flex flex-col p-4 bg-[#9BB8B9] rounded-lg shadow-md">
            <div>
                {CommonFields}
                {renderDetails()}
            </div>
            {ActionButtons}
        </div>
    );
};

export default RequestCard;
