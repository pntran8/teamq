import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import AboutUs from './routes/AboutUs.tsx';
import DirectoryPage from './routes/directory-page.tsx';
import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx';
import SubmittedRequests from './routes/SubmittedRequest.tsx';
import InterpreterRequestForm from './routes/InterpreterRequestForm.tsx';
import SubmittedInterpreterRequests from './routes/SubmittedInterpreterRequests.tsx';
import AdminPage from './routes/AdminPage.tsx';
import AdminMessagesPage from './routes/AdminMessagesPage.tsx';
import ContactUs from './routes/ContactUs.tsx';
import ServiceRequestsPage from './routes/ServiceRequestsPage.tsx';
import RequestDashboard from "./routes/RequestDashboard.tsx";
import ForKids from "./routes/ForKids.tsx";
import {Auth0Provider} from '@auth0/auth0-react';
import { useAuth0 } from '@auth0/auth0-react';
import Logout from './routes/Logout.tsx';
import EditMap from './components/EditMap.tsx';
import { SpeechProvider } from "./components/SpeechContext";
import CreditPage from "./routes/CreditPage.tsx";
import NotFound from "./components/NotFound";

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    date: string;
    room: string;
}

interface messageData {
    name: string;
    comment: string;
}

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    date: string;
    room: string;
}

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientID = import.meta.env.VITE_AUTH0_CLIENT_ID;

const App: () => void = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);
    const [interpreterData, setInterpreterData] = useState<InterpreterFormData[]>([]);
    const [messageData, setMessageData] = useState<messageData[]>([]);
    const { isAuthenticated, user } = useAuth0();

    useEffect(() => {
        if (isAuthenticated) {
            console.log('am logged in -- app.tsx');
        } else {
            console.log('not logged in.');
        }
    }, [user, isAuthenticated]);

    const handleFormSubmit = (data: FormData) => {
        setSubmittedData(prevData => [...prevData, data]);
    };

    const handleInterpreterSubmit = async (data: InterpreterFormData) => {
        const response = await fetch('/api/serviceRequest', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (response.ok) {
            const requests = await response.json();
        }
    };

    const handleMessageSubmit = async (data: messageData) => {
        const response = await fetch('/api/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            const savedMessage = await response.json();
            setMessageData(prev => [...prev, savedMessage]);
        }
    };
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    };

    return (
        <SpeechProvider>
            <Auth0Provider
                domain={domain}
                clientId={clientID}
                authorizationParams={{
                    redirect_uri: window.location.origin + '/',
                }}
            >
                <Router>
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/directory" element={<DirectoryPage />} />
                        <Route path="/AdminPage" element={<AdminPage />} />
                        <Route path="/admin/messages" element={<AdminMessagesPage />} />
                        <Route path="/editmap" element={<EditMap />} />
                        <Route
                            path="/request-device"
                            element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />}
                        />
                        <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
                        <Route path="/logout" element={<Logout />} />
                        <Route
                            path="/interpreter-request"
                            element={<InterpreterRequestForm onSubmit={handleInterpreterSubmit} />}
                        />
                        <Route path="/interpreter-submissions" element={<SubmittedInterpreterRequests />} />
                        <Route path="/service-requests" element={<ServiceRequestsPage />} />
                        <Route
                            path="/ContactUs"
                            element={<ContactUs onSubmit={handleMessageSubmit} />}
                        />
                        <Route path="/service-requests" element={<ServiceRequestsPage />} />
                        <Route path="/ContactUs" element={<ContactUs />} />
                        <Route path="/ForKids" element={<ForKids />} />
                        <Route path="/dashboard" element={<RequestDashboard/>} />
                        <Route path="/about" element={<AboutUs />} />
                        <Route path="/credit" element={<CreditPage />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </Router>
            </Auth0Provider>
        </SpeechProvider>
    );
};

export default App;
