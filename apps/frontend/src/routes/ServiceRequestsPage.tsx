import { useState, useEffect } from "react";

export default function ServiceRequestForm() {
    const [formData, setFormData] = useState({
        requester: "",
        location: "",
        requestType: "",
        notes: "",
    });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch("/api/service-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
        });
        if (res.ok) {
            setSubmitted(true);
        } else {
            alert("Failed to submit request");
        }
    };

    return (
        <div className="service-requests-container">
            <h2 className="text-xl font-bold mb-4">Submit a Service Request</h2>
            {submitted ? (
                <div className="text-green-600 font-semibold">Request submitted successfully!</div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        name="requester"
                        placeholder="Your Name"
                        value={formData.requester}
                        onChange={handleChange}
                        className="w-full p-2 border rounded"
                        required
                    />
                    <input
                        type="text"
                        name="location"
                        placeholder="Location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full p-2 border rounded"
                        required
                    />
                    <select
                        name="requestType"
                        value={formData.requestType}
                        onChange={handleChange}
                        className="w-full p-2 border rounded"
                        required
                    >
                        <option value="">Select Request Type</option>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Interpreter">Interpreter</option>
                        <option value="Transport">Transport</option>
                        <option value="Security">Security</option>
                    </select>
                    <textarea
                        name="notes"
                        placeholder="Additional Notes"
                        value={formData.notes}
                        onChange={handleChange}
                        className="w-full p-2 border rounded"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Submit
                    </button>
                </form>
            )}
        </div>
    );
}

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