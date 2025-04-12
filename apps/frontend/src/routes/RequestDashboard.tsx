import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';
import RequestFilter from '../components/RequestFilter';

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [newRequest, setNewRequest] = useState({
        id: 0,
        name: '',
        status: 'pending',
        device: '',
        language: '',
        serviceRequestType: '',
        date: '',
        assignedTo: ''
    });
    const [filters, setFilters] = useState({
        status: '',
        assignedTo: '',
        startDate: '',
        endDate: '',
        serviceRequestType: ''
    });

    const fetchRequests = () => {
        const savedRequests = JSON.parse(localStorage.getItem('requests') || '[]');
        setRequests(savedRequests);
    };

    const handleCreateRequest = () => {
        setShowForm(true);
    };

    const handleSubmitForm = (e: React.FormEvent) => {
        e.preventDefault();
        const updatedRequests = [...requests, newRequest];
        localStorage.setItem('requests', JSON.stringify(updatedRequests));
        setRequests(updatedRequests);
        setShowForm(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setNewRequest({
            ...newRequest,
            [e.target.name]: e.target.value
        });
    };

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    return (
        <div className="min-h-screen p-6 bg-[#f4f5f7]">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-semibold text-[#1A3C7E]">Request Dashboard</h1>
                <button
                    onClick={handleCreateRequest}
                    className="px-4 py-2 bg-[#1A3C7E] text-white rounded-md hover:bg-[#35408f] transition"
                >
                    Create New Request
                </button>
            </div>

            <RequestFilter filters={filters} handleFilterChange={handleFilterChange} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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