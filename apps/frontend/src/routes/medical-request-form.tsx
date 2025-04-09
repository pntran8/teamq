import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './MedicalDeviceRequestForm.css'; // Import styles

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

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
        setFormData({
            name: '',
            email: '',
            device: '',
            quantity: '',
            reason: '',
            dateTime: '',
            roomLocation: ''
        });
        navigate('/submissions'); // Navigate to the submissions page after submission
    };

    return (
        <body className="medDevRequest">
        <div className="form-container">
            <h2>Medical Device Request Form</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Name"
                    required
                />
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    required
                />
                <input
                    type="text"
                    name="device"
                    value={formData.device}
                    onChange={handleChange}
                    placeholder="Device Name"
                    required
                />
                <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="Quantity"
                    required
                />
                <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Reason for Request"
                    required
                />
                <input
                    type="datetime-local"
                    name="dateTime"
                    value={formData.dateTime}
                    onChange={handleChange}
                    required
                />
                <input
                    type="text"
                    name="roomLocation"
                    value={formData.roomLocation}
                    onChange={handleChange}
                    placeholder="Room Location"
                    required
                />
                <button type="submit" className="submit-button">Submit</button>
            </form>

            <div className="button-container">
                <a href="/" className="button">Back to Home</a>
                <button onClick={() => navigate('/submissions')} className="button">View Submitted Requests</button>
            </div>
        </div>
        </body>
    );
};

export default MedicalDeviceRequestForm;