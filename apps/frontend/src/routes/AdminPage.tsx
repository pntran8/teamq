import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import HomePageHeader from '../components/home-page-header';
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
        <div className="h-screen flex flex-col bg-[#e0ecec] font-pt-serif">
            <div className="bg-[#e0ecec]">
                <HomePageHeader />
            </div>

            <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 px-6 py-8 overflow-hidden">
                {/* Left Panel */}
                <div className="bg-[#1c3b32] text-white p-8 rounded-xl shadow-lg w-full max-w-md">
                    <h1 className="text-3xl font-bold mb-4">Welcome Admin</h1>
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

                    <div className="flex flex-col gap-4">
                        <button
                            onClick={() => document.getElementById('csv-upload')?.click()}
                            className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-3 px-4 rounded-md hover:bg-[#71a7a8] transition"
                        >
                            Import CSV <FiDownload size={18} />
                        </button>

                        <button
                            onClick={handleExport}
                            className="flex items-center justify-center gap-2 bg-[#888888] text-white font-semibold py-3 px-4 rounded-md hover:bg-[#666666] transition"
                        >
                            Export CSV <FiUpload size={18} />
                        </button>

                        <button
                            onClick={() => navigate('/')}
                            className="bg-black text-white py-2 px-4 rounded-full mt-6 hover:bg-gray-800"
                        >
                            Back
                        </button>
                    </div>

                    {successMessage && (
                        <p className="mt-6 text-green-400 font-semibold">{successMessage}</p>
                    )}
                </div>

                {/* Right Panel - Dropzone */}
                <div
                    {...getRootProps()}
                    className={`bg-white p-10 rounded-xl w-full max-w-md border-4 border-dashed cursor-pointer transition ${
                        isDragActive ? 'border-green-400' : 'border-gray-400'
                    }`}
                >
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center text-gray-500">
                        <FiDownload size={64} />
                        <p className="mt-4 text-center">
                            {isDragActive
                                ? "Drop the CSV file here..."
                                : "Drag & drop a CSV file here, or click Import CSV"}
                        </p>
                        {fileName && (
                            <p className="text-sm mt-2 text-gray-700">Selected: {fileName}</p>
                        )}
                    </div>
                </div>
            </main>

            <HomePageFooter />
        </div>
    );
};

export default AdminPage;
