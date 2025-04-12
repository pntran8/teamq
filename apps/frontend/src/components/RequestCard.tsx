import React from 'react';

interface RequestCardProps {
    request: {
        name: string;
        status: string;
        device: string;
        language: string;
        serviceRequestType: string;
        date: string;
        assignedTo: string;
    };
}

const RequestCard: React.FC<RequestCardProps> = ({ request }) => {
    return (
        <div className="p-4 bg-white rounded-lg shadow-md mb-4">
            <h3 className="text-xl font-semibold text-[#1A3C7E]">{request.name}</h3>
            <p>Status: {request.status}</p>
            <p>Device: {request.device}</p>
            <p>Language: {request.language}</p>
            <p>Service Type: {request.serviceRequestType}</p>
            <p>Date: {request.date}</p>
            <p>Assigned To: {request.assignedTo}</p>
        </div>
    );
};

export default RequestCard;