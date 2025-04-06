import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './InterpreterRequestForm.css';

interface InterpreterFormData {
    name: string;
    email: string;
    language: string;
    otherLanguage: string;
    roomLocation: string;
    dateTime: string;  // Added dateTime field
    employeeID: string;
}

const InterpreterRequestForm: React.FC<{ onSubmit: (data: InterpreterFormData) => void }> = ({ onSubmit }) => {
    const [formData, setFormData] = useState<InterpreterFormData>({
        name: '',
        email: '',
        language: '',
        otherLanguage: '',
        roomLocation: '',
        dateTime: '',  // Initializing dateTime field
        employeeID: "1" //Needs to be set by finding out who is logged in later on
    });

    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({
            name: '',
            email: '',
            language: '',
            otherLanguage: '',
            roomLocation: '',
            dateTime: '',  // Resetting dateTime after submission
            employeeID: "1"
        });
        navigate('/interpreter-submissions');
    };

    return (
        <div className="medDevRequest" style={{ backgroundImage: 'url(../../public/hospitalblurry.jpg)' }}>
            <div className="form-container">
                <h2>Interpreter Request Form</h2>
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
                    <select
                        name="language"
                        value={formData.language}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Language</option>
                        <option value="Spanish">Spanish</option>
                        <option value="Portuguese">Portuguese</option>
                        <option value="Chinese">Chinese</option>
                        <option value="Haitian Creole">Haitian Creole</option>
                        <option value="Vietnamese">Vietnamese</option>
                        <option value="Other">Other</option>
                    </select>
                    {formData.language === 'Other' && (
                        <input
                            type="text"
                            name="otherLanguage"
                            value={formData.otherLanguage}
                            onChange={handleChange}
                            placeholder="Enter other language"
                            required
                        />
                    )}
                    <input
                        type="datetime-local"
                        name="dateTime"  // Added dateTime input above room location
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
                    <input
                        type="hidden"
                        name="employeeId"
                        value={formData.employeeID}
                    />
                    <button type="submit" className="submit-button">Submit</button>
                </form>

                <div className="button-container">
                    <a href="/" className="button">Back to Home</a>
                    <button onClick={() => navigate('/interpreter-submissions')} className="button">View Submitted Interpreter Requests</button>
                </div>
            </div>
        </div>
    );
};

export default InterpreterRequestForm;
