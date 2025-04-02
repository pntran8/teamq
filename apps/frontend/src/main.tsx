// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import App from './medicaldevicerequestform';
// import './styles.css';
//
// ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
//         <App />
// );
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './styles.css';

const Homepage: React.FC = () => {
    return (
        <div className="container">
            <h1>Welcome to Our Hospital</h1>
            <p>Your health is our priority. We provide top-notch medical services to ensure your well-being.</p>
            <a href="/request-device" className="button">Request a Medical Device</a>
        </div>
    );
};

const MedicalDeviceRequestForm: React.FC = () => {
    const [formData, setFormData] = React.useState({
        name: '',
        email: '',
        device: '',
        quantity: '',
        reason: '',
        dateTime: '',
        roomLocation: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        alert('Form Submitted Successfully');
        setFormData({ name: '', email: '', device: '', quantity: '', reason: '', dateTime: '', roomLocation: '' });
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
        </div>
    );
};

const Main: React.FC = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/request-device" element={<MedicalDeviceRequestForm />} />
            </Routes>
        </Router>
    );
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <Main />
    </React.StrictMode>
);
