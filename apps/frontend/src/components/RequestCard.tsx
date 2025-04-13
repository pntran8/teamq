import React from 'react';
import type {Request} from '../routes/RequestDashboard.tsx';

interface RequestCardProps {
    request: Request;
}

const RequestCard: React.FC<RequestCardProps> = ({ request }) => {
    if(request.serviceRequestType === 'Equipment')
    {
        return (
        <div className="p-4 bg-white rounded-lg shadow-md mb-4">
            <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
            <p>Status: {request.status}</p>
            <p>Service Type: {request.serviceRequestType}</p>
            <p>Device: {request.device}</p>
            <p>Quantity: {request.quantity}</p>
            <p>Date: {request.date}</p>
        </div>
        );
    }
    if(request.serviceRequestType === 'Interpreter')
    {
        return (
            <div className="p-4 bg-white rounded-lg shadow-md mb-4">
                <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
                <p>Status: {request.status}</p>
                <p>Language: {request.language}</p>
                <p>Mode of Communication: {request.commMode}</p>
                <p>Service Type: {request.serviceRequestType}</p>
                <p>Date: {request.date}</p>
            </div>
        );
    }
};

export default RequestCard;