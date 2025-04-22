import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import HomePageHeader from '../components/contact_us_heading.tsx';
import HomePageFooter from '../components/home-page-footer';

type Message = {
    id: number;
    sender: string;
    body: string;
};

const mockMessages: Message[] = [
    { id: 1, sender: 'John Doe', body: 'Great job on the site!' },
    { id: 2, sender: 'Jane Smith', body: 'I cannot log in to my profile.' },
    { id: 3, sender: 'Carlos Mendez', body: 'Would love a dark mode feature!' },
];

const AdminMessagesPage: React.FC = () => {
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#b7d6dd] to-[#e0ecec]">
            <HomePageHeader />

            <main className="flex-1 p-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-3xl font-semibold text-[#1D2D24]">Messages</h1>
                    <div className="flex gap-2">
                        <Button
                            onClick={() => setViewMode('card')}
                            className={viewMode === 'card' ? 'bg-[#1D2D24] text-white' : 'bg-white border'}
                        >
                            Card View
                        </Button>
                        <Button
                            onClick={() => setViewMode('table')}
                            className={viewMode === 'table' ? 'bg-[#1D2D24] text-white' : 'bg-white border'}
                        >
                            Table View
                        </Button>
                    </div>
                </div>

                {viewMode === 'card' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mockMessages.map((msg) => (
                            <div key={msg.id} className="bg-white p-4 rounded-lg shadow border">
                                <p className="text-sm text-gray-700 mb-1">From: {msg.sender}</p>
                                <p className="text-gray-800">{msg.body}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow text-sm">
                            <thead className="bg-[#1D2D24] text-white">
                            <tr>
                                <th className="px-4 py-2 text-left">Sender</th>
                                <th className="px-4 py-2 text-left">Message</th>
                            </tr>
                            </thead>
                            <tbody>
                            {mockMessages.map((msg) => (
                                <tr key={msg.id} className="border-t hover:bg-gray-50">
                                    <td className="px-4 py-2">{msg.sender}</td>
                                    <td className="px-4 py-2">{msg.body}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            <HomePageFooter />
        </div>
    );
};

export default AdminMessagesPage;
