import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    roomLocation: string;
}

const SubmittedInterpreterRequests: React.FC<{ data: InterpreterFormData[] }> = ({ data }) => {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <body className="medDevRequest">
        <div className="submitted-requests-container">
            <h2>Submitted Interpreter Requests</h2>
            <button onClick={handleBack} className="back-button">Back to form</button>

            {data.length === 0 ? (
                <p>No requests submitted yet.</p>
            ) : (
                data.map((entry, index) => (
                    <div key={index} className="request-entry">
                        <p><strong>Name:</strong> {entry.name}</p>
                        <p><strong>Email:</strong> {entry.email}</p>
                        <p><strong>Language:</strong> {entry.language === 'Other' ? entry.otherLanguage : entry.language}</p>
                        <p><strong>Room Location:</strong> {entry.roomLocation}</p>
                        <hr />
                    </div>
                ))
            )}
        </div>
        </body>
    );
};

export default SubmittedInterpreterRequests;
