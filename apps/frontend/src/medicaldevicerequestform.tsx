// @ts-ignore
import React, { useState } from 'react';

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

interface FormPageProps {
    onSubmit: (data: FormData) => void;
    viewSubmissions: () => void;
}

interface SubmittedPageProps {
    data: FormData[];
    onBack: () => void;
}

const FormPage: React.FC<FormPageProps> = ({ onSubmit, viewSubmissions }) => {
    const [formData, setFormData] = useState<FormData>({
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
        onSubmit(formData);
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
            <button onClick={viewSubmissions} style={{ marginTop: '10px' }}>View Submissions</button>
        </div>
    );
};

const SubmittedPage: React.FC<SubmittedPageProps> = ({ data, onBack }) => {
    const formatDateTime = (dateTime: string) => {
        if (!dateTime) return 'N/A';
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateTime).toLocaleString(undefined, options);
    };

    // @ts-ignore
    return (
        <div className="container">
            <h2>Submitted Requests</h2>
            {data.length === 0 ? (
                <p>No requests submitted yet.</p>
            ) : (
                data.map((entry: FormData, index: number) => (
                    <div key={index}>
                        <p><strong>Name:</strong> {entry.name}</p>
                        <p><strong>Email:</strong> {entry.email}</p>
                        <p><strong>Device:</strong> {entry.device}</p>
                        <p><strong>Quantity:</strong> {entry.quantity}</p>
                        <p><strong>Reason:</strong> {entry.reason}</p>
                        <p><strong>Date & Time:</strong> {formatDateTime(entry.dateTime)}</p>
                        <p><strong>Room Location:</strong> {entry.roomLocation}</p>
                        <hr />
                    </div>
                ))
            )}
            <button onClick={onBack}>Back to Form</button>
        </div>
    );
};

const App: React.FC = () => {
    const [submittedData, setSubmittedData] = useState<FormData[]>([]);
    const [viewSubmissions, setViewSubmissions] = useState(false);

    const handleSubmit = (data: FormData) => {
        setSubmittedData((prevData: FormData[]) => [...prevData, data]);
    };

    return viewSubmissions ? (
        <SubmittedPage data={submittedData} onBack={() => setViewSubmissions(false)} />
    ) : (
        <FormPage onSubmit={handleSubmit} viewSubmissions={() => setViewSubmissions(true)} />
    );
};

export default App;
