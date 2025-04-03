import React, {useState} from 'react';
import {BrowserRouter as Router, Routes, Route,} from 'react-router-dom';
import HomePage from './routes/HomePage';
import DirectoryPage from './routes/directory-page';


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
            </Routes>
        </Router>
    );
};

export default App;