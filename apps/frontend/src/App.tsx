import React, {useEffect, useState} from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import DirectoryPage from './routes/directory-page';
import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx';
import SubmittedRequests from './routes/SubmittedRequest.tsx';
import LoginForm from './routes/LoginForm.tsx';
import InterpreterRequestForm from './routes/InterpreterRequestForm.tsx';
import SubmittedInterpreterRequests from './routes/SubmittedInterpreterRequests.tsx';
import AdminPage from './routes/AdminPage.tsx';
import ContactUs from './routes/ContactUs.tsx';
import ServiceRequestsPage from './routes/ServiceRequestsPage.tsx';
import {adminState} from "./components/IsAdmin.ts";
import RequestDashboard from "./routes/RequestDashboard.tsx";

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    date: string;
    room: string;
}

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    date: string;
    room: string;
}

const App: React.FC = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);
    const [interpreterData, setInterpreterData] = useState<InterpreterFormData[]>([]);

    if(adminState.isAdmin === true) {
        adminState.isAdmin = true;
    } else {
        adminState.isAdmin = false;
    }

    const handleFormSubmit = (data: FormData) => {
        setSubmittedData(prevData => [...prevData, data]);
    };

    const handleInterpreterSubmit = async (data: InterpreterFormData) => {
        const response = await fetch('/api/serviceRequest', {
            method: 'GET',
            headers: {'Content-Type': 'application/json'},
        });
        if (response.ok) {
            const requests = await response.json();
        }
    }

    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage/>} />
                <Route path="/directory" element={<DirectoryPage />} />
                <Route path="/AdminPage" element={<AdminPage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />} />
                <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
                <Route path="/login" element={<LoginForm/>} />
                <Route path="/interpreter-request" element={<InterpreterRequestForm onSubmit={handleInterpreterSubmit} />} />
                <Route path="/interpreter-submissions" element={<SubmittedInterpreterRequests />} />
                <Route path="/service-requests" element={<ServiceRequestsPage />} />
                <Route path="/ContactUs" element={<ContactUs />} />
                <Route path="/dashboard" element={<RequestDashboard/>} />
            </Routes>
        </Router>
    );
};

export default App;