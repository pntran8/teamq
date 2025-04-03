import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import MedicalDeviceRequestForm from './medicaldevicerequestform';

const Homepage: React.FC = () => {
    return (
        <div className="container">
            <h1>Welcome to Our Hospital</h1>
            <p>Your health is our priority. We provide top-notch medical services to ensure your well-being.</p>
            <Link to="/request-device" className="button">Request a Medical Device</Link>
        </div>
    );
};

const homepageApp: React.FC = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm />} />
            </Routes>
        </Router>
    );
};

export default homepageApp;
