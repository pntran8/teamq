import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import bgImage from '../../public/hospitalblurry.jpg';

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
        navigate('/submissions');
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover bg-center"
            style={{ backgroundImage: `url(${bgImage})` }}
        >
            <div className="w-full max-w-lg p-6 bg-[#98aad2] bg-opacity-90 rounded-xl text-center shadow-md">
                <h2 className="text-[#1e2749] text-2xl font-bold mb-4">Medical Device Request Form</h2>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Name"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <input
                        type="text"
                        name="device"
                        value={formData.device}
                        onChange={handleChange}
                        placeholder="Device Name"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <input
                        type="number"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        placeholder="Quantity"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleChange}
                        placeholder="Reason for Request"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm resize-none h-16 overflow-y-auto"
                    />
                    <input
                        type="datetime-local"
                        name="dateTime"
                        value={formData.dateTime}
                        onChange={handleChange}
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <input
                        type="text"
                        name="roomLocation"
                        value={formData.roomLocation}
                        onChange={handleChange}
                        placeholder="Room Location"
                        required
                        className="w-full p-2 border border-white/20 rounded-md text-sm"
                    />
                    <button
                        type="submit"
                        className="w-full mt-2 py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors"
                    >
                        Submit
                    </button>
                </form>

                <div className="flex flex-col gap-3 mt-4">
                    <a href="/" className="block w-full text-center py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors">
                        Back to Home
                    </a>
                    <button
                        onClick={() => navigate('/submissions')}
                        className="w-full py-2 bg-[#1e2749] text-white text-sm rounded-md hover:bg-[#35408f] transition-colors"
                    >
                        View Submitted Requests
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MedicalDeviceRequestForm;
