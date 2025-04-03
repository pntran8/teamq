
import React from 'react';

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

const SubmittedRequests: React.FC<{ data: FormData[] }> = ({ data }) => {
    return (
        <div>
            <h2>Submitted Requests</h2>
            {data.length === 0 ? (
                <p>No requests submitted yet.</p>
            ) : (
                data.map((entry, index) => (
                    <div key={index}>
                        <p><strong>Name:</strong> {entry.name}</p>
                        <p><strong>Email:</strong> {entry.email}</p>
                        <p><strong>Device:</strong> {entry.device}</p>
                        <p><strong>Quantity:</strong> {entry.quantity}</p>
                        <p><strong>Reason:</strong> {entry.reason}</p>
                        <p><strong>Date & Time:</strong> {new Date(entry.dateTime).toLocaleString()}</p>
                        <p><strong>Room Location:</strong> {entry.roomLocation}</p>
                        <hr />
                    </div>
                ))
            )}
        </div>
    );
};

export default SubmittedRequests;
