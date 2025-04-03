import React, {useState} from 'react';
import {BrowserRouter as Router, Routes, Route,} from 'react-router-dom';
import Homepage from './routes/Homepage.tsx';
import DirectoryPage from "./routes/directory-page.tsx";
import MedicalDeviceRequestForm from "./routes/medical-request-form.tsx";
import SubmittedRequests from "./routes/submitted-request.tsx";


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
                <Route path="/" element={<Homepage />} />
                <Route path="/directory" element={<DirectoryPage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm onSubmit={handleFormSubmit} />} />
                <Route path="/submissions" element={<SubmittedRequests data={submittedData} />} />
            </Routes>
        </Router>
    );
};

export default App;
