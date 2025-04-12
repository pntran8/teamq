Naponator
naponator
Do Not Disturb

Naponator — 6:19 PM
hi
import React from 'react';

interface RequestFormProps {
    newRequest: any;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleSubmitForm: (e: React.FormEvent) => void;
    Expand
    RequestForm.tsx
    5 KB
    import React from 'react';

    interface RequestFilterProps {
    filters: any;
    handleFilterChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}
Expand
RequestFilter.tsx
3 KB
import React from 'react';

interface RequestCardProps {
    request: {
        name: string;
        status: string;
        Expand
        RequestCard.tsx
        1 KB
        import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';
import RequestFilter from '../components/RequestFilter';

const RequestDashboard: React.FC = () => {
    Expand
    RequestDashboard.tsx
    3 KB
    last file goes in routes
    the other 3 go in components
﻿
Nock
    nock9552

    import React from 'react';

    interface RequestFilterProps {
        filters: any;
        handleFilterChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    }

    const RequestFilter: React.FC<RequestFilterProps> = ({ filters, handleFilterChange }) => {
        return (
            <div className="mb-6 p-4 bg-white rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-[#1A3C7E] mb-4">Filters</h2>
                <div className="flex gap-4">
                    {/* Filter by Status */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <select
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                            className="w-full p-2 border border-gray-300 rounded-md mb-4"
                        >
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    {/* Filter by Service Request Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Service Request Type</label>
                        <select
                            name="serviceRequestType"
                            value={filters.serviceRequestType}
                            onChange={handleFilterChange}
                            className="w-full p-2 border border-gray-300 rounded-md mb-4"
                        >
                            <option value="">All Types</option>
                            <option value="Medical">Medical</option>
                            <option value="Interpreter">Interpreter</option>
                        </select>
                    </div>
                </div>
            </div>
        );
    };

    export default RequestFilter;
