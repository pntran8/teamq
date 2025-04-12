import React, { useState, useEffect } from 'react';
import RequestForm from '../components/RequestForm';
import RequestCard from '../components/RequestCard';

type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance';

type Request = {
    id: number;
    name: string;
    status: string;
    priority: string;
    location: string;
    date: string;
    serviceRequestType: RequestType;
    comments: string;

    //Equipment
    device?: string;
    quantity?: string;

    //Interpreter
    language?: string;
    commMode?: string;

    //Transportation
    method?: string;
    numPatients?: string;

    //Maintenance
    equipment?: string;
    lastFixed?: string;
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [newRequest, setNewRequest] = useState<Request>({
        id: 0,
        name: '',
        status: 'Unassigned',
        priority: '',
        location: '',
        date: '',
        serviceRequestType: 'Equipment',
        comments: '',

        device: '',
        quantity: '',
        language: '',
        commMode: '',
        method: '',
        numPatients: '',
        equipment: '',
        lastFixed: '',
    });

    const [showForm, setShowForm] = useState(false);

    const handleCreateRequest = () => setShowForm(true);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewRequest({ ...newRequest, [name]: value });
    };

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();

        const commonFields = {
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: 1,
        };

        let endpoint = '';
        let fullForm = {};

        switch (newRequest.serviceRequestType) {
            case 'Equipment':
                endpoint = '/api/equipmentRequest';
                fullForm = {
                    ...commonFields,
                    device: newRequest.device,
                    quantity: newRequest.quantity,
                };
                break;
            case 'Interpreter':
                endpoint = '/api/interpreterRequest';
                fullForm = {
                    ...commonFields,
                    language: newRequest.language,
                    commMode: newRequest.commMode,
                };
                break;
            case 'Transportation':
                endpoint = '/api/transportationRequest';
                fullForm = {
                    ...commonFields,
                    method: newRequest.method,
                    numPatients: newRequest.numPatients,
                };
                break;
            case 'Maintenance':
                endpoint = '/api/maintenanceRequest';
                fullForm = {
                    ...commonFields,
                    equipment: newRequest.equipment,
                    lastFixed: newRequest.lastFixed,
                };
                break;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fullForm),
        });

        if (response.ok) {
            const saved = await response.json();
            setRequests([...requests, saved]);
            setShowForm(false);
        }

        setNewRequest({
            id: 0,
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: 'Equipment',
            comments: '',
            device: '',
            quantity: '',
            language: '',
            commMode: '',
            method: '',
            numPatients: '',
            equipment: '',
            lastFixed: '',
        });
    };

    return (
        <div className="p-6">
            <div className="flex justify-between mb-6">
                <h1 className="text-3xl font-bold">Service Requests</h1>
                <button
                    onClick={handleCreateRequest}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    Create New Request
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requests.map((request) => (
                    <RequestCard key={request.id} request={request} />
                ))}
            </div>

            {showForm && (
                <RequestForm
                    newRequest={newRequest}
                    handleInputChange={handleInputChange}
                    handleSubmitForm={handleSubmitForm}
                />
            )}
        </div>
    );
};

export default RequestDashboard;
