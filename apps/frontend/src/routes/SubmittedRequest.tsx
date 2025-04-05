import React from 'react';
import { useNavigate } from 'react-router-dom';

interface FormData {
    name: string;
    email: string;
    device: string;
    quantity: string;
    reason: string;
    dateTime: string;
    roomLocation: string;
}

const SubmittedRequests: React.FC<{ data: FormData[] }> = ({ data }) => {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="min-h-screen bg-cover bg-center bg-fixed flex justify-center items-center" style={{ backgroundImage: 'url(../../public/hospitalblurry.jpg)' }}>
            <div className="max-w-md p-5 bg-[#98aad2] rounded-lg text-center w-full mx-auto">
                <h2 className="text-2xl font-bold text-[#1e2749] mb-4">Submitted Requests</h2>

                <button
                    onClick={handleBack}
                    className="w-full p-2 bg-[#1e2749] text-white text-sm rounded-lg cursor-pointer hover:bg-[#35408f] transition-colors mb-4"
                >
                    Back to form
                </button>

                {data.length === 0 ? (
                    <p className="text-[#2c3e50]">No requests submitted yet.</p>
                ) : (
                    data.map((entry, index) => (
                        <div key={index} className="bg-white p-4 mb-4 rounded-lg shadow-md">
                            <p className="text-sm text-[#2c3e50]"><strong>Name:</strong> {entry.name}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Email:</strong> {entry.email}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Device:</strong> {entry.device}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Quantity:</strong> {entry.quantity}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Reason:</strong> {entry.reason}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Date & Time:</strong> {new Date(entry.dateTime).toLocaleString()}</p>
                            <p className="text-sm text-[#2c3e50]"><strong>Room Location:</strong> {entry.roomLocation}</p>
                            <hr className="my-2 border-gray-300" />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default SubmittedRequests;