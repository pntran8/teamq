import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    roomLocation: string;
    dateTime: string;
}

const SubmittedInterpreterRequests: React.FC<{ data: InterpreterFormData[] }> = ({ data }) => {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="medDevRequest" style={{ backgroundImage: 'url(../../public/hospitalblurry.jpg)' }}>
            <div className="submitted-requests-container">
                <h2>Submitted Interpreter Requests</h2>
                <button onClick={handleBack} className="back-button">Back to form</button>

                {data.length === 0 ? (
                    <p>No requests submitted yet.</p>
                ) : (
                    <div className="scrollable-request-list">
                        {data.map((entry, index) => (
                            <div key={index} className="request-entry">
                                <p><strong>Name:</strong> {entry.name}</p>
                                <p><strong>Email:</strong> {entry.email}</p>
                                <p><strong>Language:</strong> {entry.language === 'Other' ? entry.otherLanguage : entry.language}</p>
                                <p><strong>Date & Time:</strong> {new Date(entry.dateTime).toLocaleString()}</p>
                                <p><strong>Room Location:</strong> {entry.roomLocation}</p>
                                <hr />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SubmittedInterpreterRequests;
