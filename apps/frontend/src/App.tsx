import React, {useEffect, useState} from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import DirectoryPage from './routes/directory-page';
import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx';
import SubmittedRequests from './routes/SubmittedRequest.tsx';
import Login from './routes/Login.tsx';
import InterpreterRequestForm from './routes/InterpreterRequestForm.tsx';
import SubmittedInterpreterRequests from './routes/SubmittedInterpreterRequests.tsx';
import AdminPage from './routes/AdminPage.tsx';
import ContactUs from './routes/ContactUs.tsx';
import ServiceRequestsPage from './routes/ServiceRequestsPage.tsx';
import {adminState} from "./components/IsAdmin.ts";
import {Auth0Provider} from '@auth0/auth0-react';
import { useAuth0 } from '@auth0/auth0-react';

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

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientID = import.meta.env.VITE_AUTH0_CLIENT_ID;

const App: () => void = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);
    const [interpreterData, setInterpreterData] = useState<InterpreterFormData[]>([]);
    const { isAuthenticated, user } = useAuth0();

    // if(adminState.isAdmin === true) {
    //     adminState.isAdmin = true;
    // } else {
    //     adminState.isAdmin = false;
    // }

    useEffect(() => {
        if (user && isAuthenticated) {
            adminState.isAdmin = true;
            console.log("am logged in -- app.tsx");
        } else {
            console.log("not logged in.");
        }
    }, [user, isAuthenticated]);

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
    const handleLoginSubmit = async () => {
        const [authDomKey, authCliKey] = await Promise.all([
            fetch('/api/authodom/key'),
            fetch('/api/authocli/key'),
        ]);

        //const Profile = () => {
        //}

        console.log(authDomKey);
        console.log(authCliKey);

        //domain = await authDomKey.json();
        // clientID = await authCliKey.json();
    };

    return (
        <Auth0Provider
            domain={domain}
            clientId={clientID}
            authorizationParams={{
                redirect_uri: window.location.origin + '/login',
            }}
        >
            <Router>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/directory" element={<DirectoryPage />} />
                    <Route path="/AdminPage" element={<AdminPage />} />
                    <Route
                        path="/request-device"
                        element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />}
                    />
                    <Route
                        path="/submissions"
                        element={<SubmittedRequests data={submittedData} />}
                    />
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/interpreter-request"
                        element={<InterpreterRequestForm onSubmit={handleInterpreterSubmit} />}
                    />
                    <Route
                        path="/interpreter-submissions"
                        element={<SubmittedInterpreterRequests />}
                    />
                    <Route path="/service-requests" element={<ServiceRequestsPage />} />
                    <Route path="/ContactUs" element={<ContactUs />} />
                </Routes>
            </Router>
        </Auth0Provider>
    );
};

export default App;