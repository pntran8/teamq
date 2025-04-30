import React from 'react';
import type { Request } from '../routes/RequestDashboard';
import { Pencil, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { Button } from './ui/Button';
import DeleteAlert from './ui/DeleteAlert.tsx';

interface RequestTableProps {
    requests: Request[];
    deleteCard: (id: number) => void;
    editCard: (request: Request) => void;
    sortKey: keyof Request | '';
    sortOrder: 'asc' | 'desc';
    setSortKey: (key: keyof Request) => void;
    setSortOrder: (order: 'asc' | 'desc') => void;
}

const RequestTable: React.FC<RequestTableProps> = ({
                                                       requests,
                                                       deleteCard,
                                                       editCard,
                                                       sortKey,
                                                       sortOrder,
                                                       setSortKey,
                                                       setSortOrder
                                                   }) => {
    const handleSort = (key: keyof Request) => {
        if (sortKey === key) {
            setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortOrder('asc');
        }
    };

    const getSortIcon = (key: keyof Request) => {
        if (sortKey !== key) return <ArrowUpDown className="w-4 h-4 inline ml-1" />;
        return sortOrder === 'asc' ? (
            <ArrowUp className="w-4 h-4 inline ml-1" />
        ) : (
            <ArrowDown className="w-4 h-4 inline ml-1" />
        );
    };

    return (
        <div className="">

            <table className="min-w-full bg-white border border-gray-300 text-sm border-separate border-spacing-0">
                <thead className="sticky top-0 bg-[#1D2D24] text-white z-10 isolate">
                <tr>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('name')}>
                        Name {getSortIcon('name')}
                    </th>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('date')}>
                        Date {getSortIcon('date')}
                    </th>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('location')}>
                        Location {getSortIcon('location')}
                    </th>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('serviceRequestType')}>
                        Type {getSortIcon('serviceRequestType')}
                    </th>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('status')}>
                        Status {getSortIcon('status')}
                    </th>
                    <th className="px-4 py-2 text-left cursor-pointer" onClick={() => handleSort('priority')}>
                        Priority {getSortIcon('priority')}
                    </th>
                    <th className="px-4 py-2 text-left">Details</th>
                    <th className="px-4 py-2 text-left">Actions</th>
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
                                        return `${req.TransportationRequest?.method} (Patient Count: ${req.TransportationRequest?.numPatients})`;
                                    case 'Maintenance':
                                        return `${req.MaintenanceRequest?.equipment} (Fixed: ${new Date(
                                            req.MaintenanceRequest?.lastFixed
                                        ).toLocaleString()})`;
                                    case 'Sanitation':
                                        return `${req.SanitationRequest?.cleaningType} (Area: ${req.SanitationRequest?.areaType})`;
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
                            <DeleteAlert request={req} deleteCard={deleteCard} />
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default RequestTable;
