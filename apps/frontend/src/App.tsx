import React, {useState} from 'react';
import {BrowserRouter as Router, Routes, Route,} from 'react-router-dom';
import HomePage from './routes/Homepage.tsx';
import DirectoryPage from './routes/directory-page';
import MedicalDeviceRequestForm from './routes/MedicalRequestForm.tsx'
import SubmittedRequests from "./routes/SubmittedRequest.tsx";
import LoginForm  from "./routes/LoginForm.tsx";


interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}


const App: React.FC = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);

    const handleFormSubmit = (data: FormData) => {
        setSubmittedData(prevData => [...prevData, data]);
    };

    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/directory" element={<DirectoryPage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />} />
                <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
                <Route path="/login" element={<LoginForm/>}/>
            </Routes>
        </Router>
    );
};

export default App;
