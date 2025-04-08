import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    room: string;
    date: string;
}

const SubmittedInterpreterRequests: React.FC = () => {
    const navigate = useNavigate();
    const [interpreterRequests, setInterpreterRequests] = useState<InterpreterFormData[]>([]);


    const handleBack = () => {
        navigate(-1);
    };

    useEffect(() => {
        fetch("http://localhost:3001/api/interpreter", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            }
        })
            .then((response) => response.json())
            .then((fetchedRequests) => {
                console.log("Fetched interpreter requests:", fetchedRequests);
                setInterpreterRequests(fetchedRequests);
            })
            .catch((error) => {
                console.error("Error fetching interpreter requests:", error);
            });
    }, []);

    return (
        <div className="medDevRequest">
            <div className="submitted-requests-container">
                <h2>Submitted Interpreter Requests</h2>
                <button onClick={handleBack} className="back-button">Back to form</button>

                <div className="scrollable-request-list">
                    {interpreterRequests.length === 0 ? (
                        <div className="no-requests-message">
                            <p>No requests submitted yet.</p>
                        </div>
                    ) : (
                        interpreterRequests.map((entry, index) => (
                            <div key={index} className="request-entry">
                                <p><strong>Name:</strong> {entry.name}</p>
                                <p><strong>Email:</strong> {entry.email}</p>
                                <p><strong>Language:</strong> {entry.language}</p>
                                <p><strong>Date & Time:</strong> {new Date(entry.date).toLocaleString()}</p>
                                <p><strong>Room Location:</strong> {entry.room}</p>
                                <hr />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default SubmittedInterpreterRequests;

