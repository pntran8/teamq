import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Homepage from './Homepage'; // Import Homepage component
import MedicalDeviceRequestForm from './medicaldevicerequestform'; // Import Medical Device Request Form
import SubmittedRequests from './SubmittedRequests'; // Import Submitted Requests component
import './styles.css';

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

const Main: React.FC = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);

    const handleFormSubmit = (data: FormData) => {
        setSubmittedData(prevData => [...prevData, data]);
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />} />
                <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
            </Routes>
        </Router>
    );
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <Main />
    </React.StrictMode>
);
