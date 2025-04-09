import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedRequests.css'; // Import the styles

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
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1); // Goes back to the previous page
    };

    return (
        <body className="medDevRequest"> {/* Applies the same background */}
        <div className="submitted-requests-container">
            <h2>Submitted Requests</h2>
            <button onClick={handleBack} className="back-button">Back to form</button>

            {data.length === 0 ? (
                <p>No requests submitted yet.</p>
            ) : (
                data.map((entry, index) => (
                    <div key={index} className="request-entry">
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
        </body>
    );
};

export default SubmittedRequests;
