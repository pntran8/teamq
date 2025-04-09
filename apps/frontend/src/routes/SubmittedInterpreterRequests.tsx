import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SubmittedInterpreterRequests.css';

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    room: string;
    date: string;
    employeeID: string;
}

interface Employee {
    eid: string;
    name: string;
    dept: string;
}

const SubmittedInterpreterRequests: React.FC = () => {
    const navigate = useNavigate();
    const [interpreterRequests, setInterpreterRequests] = useState<InterpreterFormData[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);

    const handleBack = () => {
        navigate('/service-requests');
    };

    useEffect(() => {
        // gets both interpreter requests and employee list
        const fetchData = async () => {
            try {
                const [interpreterRes, employeeRes] = await Promise.all([
                    fetch("http://localhost:3001/api/interpreter"),
                    fetch("http://localhost:3001/api/employee")
                ]);

                const interpreterData: InterpreterFormData[] = await interpreterRes.json();
                const employeeData: Employee[] = await employeeRes.json();
                //console.log(employeeData);
                console.log(interpreterData);

                setInterpreterRequests(interpreterData);
                setEmployees(employeeData);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, []);

    //Gets employees name from database
    const getEmpName = (eid: string) => {
        console.log("Looking for eid:", eid);
        console.log("Available employees:", employees);

        console.log("eid type:", typeof eid);
        console.log("emp.eid type:", typeof employees[0]?.eid);

        const match = employees.find(emp => emp.eid === eid);
        return match ? match.name : "Unknown";
    };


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
                                <p><strong>Name:</strong> {getEmpName(entry.employeeID)}</p>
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