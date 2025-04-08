import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface CSVRow {
    [key: string]: string;
}

const AdminPage: React.FC = () => {
    const [csvData, setCsvData] = useState<CSVRow[]>([]);
    const [fileName, setFileName] = useState<string>('');
    const navigate = useNavigate();

    //Imports CSV file to database
    const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const csv = event.target.files?.[0];
        if (!csv) return;

        setFileName(csv.name);
        const reader = new FileReader();
        reader.onload = () => {
            const csvData = reader.result as string;
            const parsedCSV = parseCSV(csvData);
            setCsvData(parsedCSV);
            fetch("http://localhost:3001/api/directory", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(parsedCSV),
            })
                .then((response) => response.json())
                .catch((error) => {
                    console.error("Error importing CSV:", error);
                });
        };
        reader.readAsText(csv);
    };

    //Parses the CSV file and updates the headers
    const parseCSV = (csvText: string): CSVRow[] => {
        const lines = csvText.trim().split('\n');
        const currentHeaders = lines[0].split(',').map((m) => m.trim().toLowerCase());
        const map: { [key: string]: string } = {
            'department/service': 'deptName',
            'building': 'building',
            'floor': 'floor',
            'roomnumber': 'room',
        };
        const fixedHeaders = currentHeaders.map((m) => map[m] || m);
        return lines.slice(1).map((line) => {
            const data = line.split(',');
            const row: CSVRow = {};
            fixedHeaders.forEach((num, index) => {
                row[num] = data[index]?.trim() || '';
            });
            return row;
        });
    };

    //Exports CSV file recieved from datbase
    const handleExport = () => {
        // Fetch the CSV file from the server
        fetch("http://localhost:3001/api/directory")
            .then((response) => response.blob())
            .then((blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', 'PatriotPlaceDirectory.csv');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch((error) => {
                console.error("Error exporting CSV:", error);
            });
    };



    return (
        <div
            className="min-h-screen w-full flex items-center justify-center bg-cover bg-center relative"
            style={{ backgroundImage: "url('/hospitalblurry.jpg')" }}
        >
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-[#b5d6e6b3] z-0" />

            <div className="relative z-10 w-full max-w-md bg-[#98aad2e6] text-[#1e2749] rounded-3xl px-8 py-10 shadow-lg">
                <h2 className="text-3xl font-bold text-center mb-4">Admin Page</h2>
                <h3 className="text-xl font-semibold text-center mb-6">Manage CSV Data</h3>

                {/* Upload Button */}
                <div className="flex flex-col items-center space-y-2 mb-6">
                    <input
                        id="csv-file"
                        type="file"
                        accept=".csv"
                        onChange={handleCSVUpload}
                        className="hidden"
                    />
                    <button
                        onClick={() => document.getElementById('csv-file')?.click()}
                        className="w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition"
                    >
                        Import CSV
                    </button>
                    {fileName && (
                        <p className="text-sm text-[#1e2749]/80">Selected file: {fileName}</p>
                    )}
                </div>

                {/* CSV Preview */}
                {csvData.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md p-4 mb-6 overflow-x-auto max-h-60 overflow-y-auto">
                        <h4 className="text-base font-semibold mb-2">Data Successfully imported:</h4>
                        <table className="w-full text-sm border-collapse">
                            <thead>
                            <tr>
                                {Object.keys(csvData[0]).map((header, idx) => (
                                    <th key={idx} className="border px-2 py-1 bg-[#f2f2f2] text-left">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {csvData.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {Object.values(row).map((value, cellIndex) => (
                                        <td key={cellIndex} className="border px-2 py-1 bg-[#fafafa]">
                                            {value}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Stacked Buttons */}
                <div className="space-y-4">
                    <button
                        onClick={handleExport}
                        className="w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition"
                    >
                        Export CSV
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
