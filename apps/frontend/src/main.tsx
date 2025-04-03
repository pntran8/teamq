import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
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

const Homepage: React.FC = () => {
    return (
        <div className="container">
            <h1>Welcome to Our Hospital</h1>
            <p>Your health is our priority. We provide top-notch medical services to ensure your well-being.</p>
            <a href="/request-device" className="button">Request a Medical Device</a>
        </div>
    );
};

const MedicalDeviceRequestForm: React.FC<{ onSubmit: (data: FormData) => void }> = ({ onSubmit }) => {
    const [formData, setFormData] = useState<FormData>({
        name: '',
        email: '',
        device: '',
        quantity: '',
        reason: '',
        dateTime: '',
        roomLocation: ''
    });

    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({ name: '', email: '', device: '', quantity: '', reason: '', dateTime: '', roomLocation: '' });
        navigate('/submissions'); // Navigate to submissions page after submitting
    };

    return (
        <div className="container">
            <h2>Medical Device Request Form</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
                <input type="text" name="device" placeholder="Device Name" value={formData.device} onChange={handleChange} required />
                <input type="number" name="quantity" placeholder="Quantity" value={formData.quantity} onChange={handleChange} required />
                <textarea name="reason" placeholder="Reason for Request" value={formData.reason} onChange={handleChange} required></textarea>
                <input type="datetime-local" name="dateTime" value={formData.dateTime} onChange={handleChange} required />
                <input type="text" name="roomLocation" placeholder="Room Location" value={formData.roomLocation} onChange={handleChange} required />
                <button type="submit">Submit</button>
            </form>
            <a href="/" className="button" style={{ marginTop: '10px' }}>Back to Home</a>
            <button onClick={() => navigate('/submissions')} style={{ marginTop: '10px' }}>View Submissions</button>
        </div>
    );
};

const SubmittedRequests: React.FC<{ data: FormData[] }> = ({ data }) => {
    const navigate = useNavigate();

    return (
        <div className="container">
            <h2>Submitted Requests</h2>
            {data.length === 0 ? (
                <p>No requests submitted yet.</p>
            ) : (
                data.map((entry, index) => (
                    <div key={index}>
                        <p><strong>Name:</strong> {entry.name}</p>
                        <p><strong>Email:</strong> {entry.email}</p>
                        <p><strong>Device:</strong> {entry.device}</p>
                        <p><strong>Quantity:</strong> {entry.quantity}</p>
                        <p><strong>Reason:</strong> {entry.reason}</p>
                        <p><strong>Date & Time:</strong> {new Date(entry.dateTime).toLocaleString()}</p>
                        <p><strong>Room Location:</strong> {entry.roomLocation}</p>
                        <hr />
                    </div>
                ))
            )}
            <button onClick={() => navigate('/request-device')}>Back to Form</button>
        </div>
    );
};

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
