import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import HomePageHeader from '../components/contact_us_heading.tsx';
import HomePageFooter from '../components/home-page-footer';
import '@fontsource/pt-serif';
import '@fontsource/istok-web';
import { FiUpload, FiDownload } from 'react-icons/fi';
import { useDropzone } from 'react-dropzone';

interface CSVRow {
    [key: string]: string;
}

const AdminPage: React.FC = () => {
    const [csvData, setCsvData] = useState<CSVRow[]>([]);
    const [fileName, setFileName] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth0();

    const handleFile = (csv: File) => {
        setFileName(csv.name);
        const reader = new FileReader();
        reader.onload = () => {
            const csvText = reader.result as string;
            const parsedCSV = parseCSV(csvText);
            setCsvData(parsedCSV);

            fetch("http://localhost:3001/api/directory", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parsedCSV),
            })
                .then(() => {
                    setSuccessMessage("CSV successfully imported!");
                    setTimeout(() => setSuccessMessage(null), 4000);
                })
                .catch((error) => {
                    console.error("Error importing CSV:", error);
                });
        };
        reader.readAsText(csv);
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            handleFile(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/csv': ['.csv'] },
        multiple: false
    });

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
            fixedHeaders.forEach((key, index) => {
                row[key] = data[index]?.trim() || '';
            });
            return row;
        });
    };

    const handleExport = () => {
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
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#b7d6dd] to-[#e0ecec] font-pt-serif">
            <HomePageHeader />

            <main className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="bg-[#467073] text-white p-10 rounded-2xl shadow-xl w-full max-w-5xl">
                    <h1 className="text-4xl font-bold mb-3">Welcome Admin</h1>
                    <p className="mb-6 text-lg">Manage your CSV files in this page.</p>

                    <input
                        id="csv-upload"
                        type="file"
                        accept=".csv"
                        onChange={(e) => {
                            if (e.target.files?.[0]) {
                                handleFile(e.target.files[0]);
                            }
                        }}
                        className="hidden"
                    />

                    <div className="flex flex-col lg:flex-row gap-10 h-full">
                        {/* Buttons Section */}
                        <div className="flex flex-col gap-4 w-full max-w-sm">
                            <button
                                onClick={() => document.getElementById('csv-upload')?.click()}
                                className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-3 px-4 rounded-md hover:bg-[#E1C16E] transition"
                            >
                                Import CSV <FiDownload size={18} />
                            </button>

                            <button
                                onClick={handleExport}
                                className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-3 px-4 rounded-md hover:bg-[#E1C16E] transition"
                            >
                                Export CSV <FiUpload size={18} />
                            </button>

                            <button
                                onClick={() => navigate('/')}
                                className="bg-black text-white py-2 px-4 rounded-full mt-6 hover:bg-gray-800"
                            >
                                Back
                            </button>

                            {successMessage && (
                                <p className="mt-4 text-green-400 font-semibold">{successMessage}</p>
                            )}
                        </div>

                        {/* Dropzone Section - Fully Centered */}
                        <div className="flex w-full h-full justify-center items-center">
                            <div
                                {...getRootProps()}
                                className={`bg-white text-gray-700 p-10 rounded-xl w-full max-w-md min-h-[320px] flex flex-col justify-center items-center border-4 border-dashed transition ${
                                    isDragActive ? 'border-green-400' : 'border-gray-400'
                                }`}
                            >
                                <input {...getInputProps()} />
                                <div className="flex flex-col items-center">
                                    <div className="p-6 border-2 border-dashed border-gray-300 rounded-xl">
                                        <FiDownload size={72} />
                                    </div>
                                    <p className="mt-6 text-center text-base">
                                        {isDragActive
                                            ? "Drop the CSV file here..."
                                            : "Drag & drop a CSV file here, or click Import CSV"}
                                    </p>
                                    {fileName && (
                                        <p className="text-sm mt-2 text-gray-700">Selected: {fileName}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CSV Preview Table */}
                    {csvData.length > 0 && (
                        <div className="mt-10 bg-white text-black p-6 rounded-lg overflow-auto max-h-96">
                            <h2 className="text-xl font-semibold mb-4">CSV Preview</h2>
                            <table className="w-full text-sm border">
                                <thead>
                                <tr className="bg-gray-200">
                                    {Object.keys(csvData[0]).map((key) => (
                                        <th key={key} className="text-left p-2 border-b">{key}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {csvData.slice(0, 10).map((row, idx) => (
                                    <tr key={idx} className="border-t hover:bg-gray-100">
                                        {Object.values(row).map((value, i) => (
                                            <td key={i} className="p-2">{value}</td>
                                        ))}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            <p className="mt-2 text-sm text-gray-600">
                                Showing first {Math.min(10, csvData.length)} of {csvData.length} rows
                            </p>
                        </div>
                    )}
                </div>
            </main>

            <HomePageFooter />
        </div>
    );
};

export default AdminPage;
