

import { useEffect, useState } from "react";

interface ServiceRequest {
    id: number;
    requester: string;
    location: string;
    requestType: string;
    notes: string;
    createdAt: string;
}

export default function ServiceRequestList() {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch("/api/service-request")
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Failed to fetch service requests");
                }
                return res.json();
            })
            .then((data) => {
                console.log("Fetched requests:", data);
                setRequests(Array.isArray(data) ? data : []);
            })
            .catch((err) => setError(err.message));
    }, []);

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">All Service Requests</h2>
            {error && <div className="text-red-600">Error: {error}</div>}
            <table className="w-full border border-gray-300">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="p-2 border">Requester</th>
                        <th className="p-2 border">Location</th>
                        <th className="p-2 border">Type</th>
                        <th className="p-2 border">Notes</th>
                        <th className="p-2 border">Created At</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.isArray(requests) && requests.map((req) => (
                        <tr key={req.id} className="border-t">
                            <td className="p-2 border">{req.requester}</td>
                            <td className="p-2 border">{req.location}</td>
                            <td className="p-2 border">{req.requestType}</td>
                            <td className="p-2 border">{req.notes}</td>
                            <td className="p-2 border">{new Date(req.createdAt).toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}