import React, {useEffect, useState} from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import DirectoryPage from './routes/directory-page';

import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx';
import SubmittedRequests from './routes/SubmittedRequest.tsx';
import LoginForm from './routes/LoginForm.tsx';
import InterpreterRequestForm from './routes/InterpreterRequestForm.tsx';
import SubmittedInterpreterRequests from './routes/SubmittedInterpreterRequests.tsx';


interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    roomLocation: string;
}

const App: React.FC = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);
    const [interpreterData, setInterpreterData] = useState<InterpreterFormData[]>([]);
    useEffect(() => {
        fetch("http://localhost:3000/interpreter-requests")
            .then((res) => res.json())
            .then((data) => setInterpreterData(data.message))
    }, []);

    const handleFormSubmit = (data: FormData) => {
        setSubmittedData(prevData => [...prevData, data]);
    };

    const handleInterpreterSubmit = (data: InterpreterFormData) => {
        fetch("http://localhost:3000/interpreter-requests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data), // Send the form data as JSON
        })
            .then((res) => res.json())
            .then((response) => {
                console.log("Interpreter request submitted successfully:", response);
                // Optionally, you can update the state here if you want to display the new data immediately
            })
            .catch((err) => {
                console.error("Error submitting interpreter request:", err);
            });
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/directory" element={<DirectoryPage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />} />
                <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/interpreter-request" element={<InterpreterRequestForm onSubmit={handleInterpreterSubmit} />} />
                <Route path="/interpreter-submissions" element={<SubmittedInterpreterRequests data={interpreterData} />} />
            </Routes>
        </Router>
    );
};

export default App;
