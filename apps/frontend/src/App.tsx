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
import {Auth0Provider} from '@auth0/auth0-react';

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

const domain = process.env.REACT_APP_AUTH0_DOMAIN;
const clientID = process.env.REACT_APP_AUTH0_CLIENT_ID;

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

    const handleInterpreterSubmit = (data: InterpreterFormData) => {
        //For saving data to database
        fetch("http://localhost:3001/api/interpreter", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        })
            .then((response) => response.json())
            .then((formInfo) => {
                console.log("Interpreter request submitted successfully:", formInfo);
                //For fetching data from database for display
                return fetch("http://localhost:3001/api/interpreter", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    }
                });
            })
            .then((response) => response.json())
            .then((fetchedRequests) => {
                console.log("Interpreter requests fetched successfully:", fetchedRequests);
                setInterpreterData(fetchedRequests);
            })
            .catch((error) => {
                console.error("Error with request:", error);
            });
    };
    const handleLoginSubmit = () => {
        const [authDomKey, authCliKey] = await Promise.all([
            fetch('/api/authodom/key'),
            fetch('/api/authocli/key')
        ]);

        domain = await authDomKey.json();
        clientID = await authCliKey.json();
        


        fetch('/api/authodom/key')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`Server returned status ${res.status}. Please try again later.`);
                }
                return res.json();
            })
            .then(data => {
                if (data.apiKey) {
                    setApiKey(data.apiKey);
                    setLoadingState('idle');
                    setErrorMessage(null);

                    localStorage.setItem('mapsApiKeyData', JSON.stringify({
                        key: data.apiKey,
                        timestamp: Date.now()
                    }));
                } else {
                    throw new Error('Invalid response from server: API key not found');
                }
            })
            .catch(error => {
                console.error("Error fetching Google Maps API key:", error);
                setLoadingState('error');
                setErrorMessage(error.message || "Failed to fetch map configuration. Please try again later.");
            });
    }, []);
    }

    return (
        <Auth0Provider
        domain= 'dev-vtdh1ha5cybejcm0.us.auth0.com'
        clientId='8rQ8CdZ9e2yZIwmDEVoNOlLjwDs723pr'
        authorizationParams={{
            redirect_uri:window.location.origin + '/login'
        }}

            >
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
            </Routes>
        </Router>
        </Auth0Provider>
    );
};

export default App;