import React from 'react';
import type { Request } from '../routes/RequestDashboard';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from './ui/Button';

interface RequestTableProps {
    requests: Request[];
    deleteCard: (id: number) => void;
    editCard: (request: Request) => void;
}

const RequestTable: React.FC<RequestTableProps> = ({ requests, deleteCard, editCard }) => {
    return (
        <div className="">
            <table className="min-w-full bg-white border border-gray-300 text-sm border-separate border-spacing-0">
                <thead className="sticky top-0 bg-[#1D2D24] text-white z-10 isolate">
                <tr>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Name</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Date</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Location</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Type</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Status</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Priority</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Details</th>
                    <th className="px-4 py-2 text-left bg-[#1D2D24] text-white">Actions</th>
                </tr>
                </thead>
                <tbody>
                {requests.map(req => (
                    <tr key={req.requestID} className="border-t border-gray-300 hover:bg-gray-100">
                        <td className="px-4 py-2">{req.name}</td>
                        <td className="px-4 py-2">{new Date(req.date).toLocaleString()}</td>
                        <td className="px-4 py-2">{req.location}</td>
                        <td className="px-4 py-2">{req.serviceRequestType}</td>
                        <td className="px-4 py-2">{req.status}</td>
                        <td className="px-4 py-2">{req.priority}</td>
                        <td className="px-4 py-2">
                            {(() => {
                                switch (req.serviceRequestType) {
                                    case 'Equipment':
                                        return `${req.EquipmentRequest?.quantity} × ${req.EquipmentRequest?.device}`;
                                    case 'Interpreter':
                                        return `${req.InterpreterRequest?.language} (${req.InterpreterRequest?.commMode})`;
                                    case 'Transportation':
                                        return `${req.TransportationRequest?.method} (${req.TransportationRequest?.numPatients})`;
                                    case 'Maintenance':
                                        return `${req.MaintenanceRequest?.equipment} (Fixed: ${new Date(req.MaintenanceRequest?.lastFixed).toLocaleString()})`;
                                    default:
                                        return '';
                                }
                            })()}
                        </td>
                        <td className="px-4 py-2 flex gap-2">
                            <Button
                                className="flex items-center gap-1 bg-[#35408f] text-white hover:bg-[#2a326e]"
                                onClick={() => editCard(req)}
                            >
                                <Pencil size={14} />
                                Edit
                            </Button>
                            <Button
                                className="flex items-center gap-1 bg-[#E97982] text-white hover:bg-[#BE6D6F]"
                                onClick={() => deleteCard(req.requestID!)}
                            >
                                <Trash2 size={14} />
                                Delete
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default RequestTable;
