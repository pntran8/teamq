import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import HomePageHeader from '../components/contact_us_heading.tsx';
import HomePageFooter from '../components/home-page-footer';
import { FiUpload, FiDownload, FiMessageCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import { useDropzone } from 'react-dropzone';
import Confetti from 'react-confetti';

interface CSVRow {
    [key: string]: string;
}

const AdminPage: React.FC = () => {
    const [csvData, setCsvData] = useState<CSVRow[]>([]);
    const [fileName, setFileName] = useState('');
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [showPreview, setShowPreview] = useState(true);
    const [showConfetti, setShowConfetti] = useState(false);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth0();

    const handleFile = (csv: File) => {
        setFileName(csv.name);
        const reader = new FileReader();
        reader.onload = () => {
            const csvText = reader.result as string;
            const lines = csvText.trim().split('\n');
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            const map: Record<string, string> = {
                'department/service': 'deptName',
                building: 'building',
                floor: 'floor',
                roomnumber: 'room',
            };
            const mappedHeaders = headers.map(h => map[h] || h);
            const parsedCSV = lines.slice(1).map((line) => {
                const fields = line.split(',');
                const row: CSVRow = {};
                mappedHeaders.forEach((key, i) => {
                    row[key] = fields[i]?.trim() || '';
                });
                return row;
            });

            setCsvData(parsedCSV);
            setShowPreview(true);
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);

            fetch('http://localhost:3001/api/directory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(parsedCSV),
            })
                .then(() => {
                    setSuccessMessage('CSV successfully imported!');
                    setTimeout(() => setSuccessMessage(null), 4000);
                })
                .catch(console.error);
        };
        reader.readAsText(csv);
    };

    const onDrop = useCallback((files: File[]) => {
        if (files.length > 0) handleFile(files[0]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/csv': ['.csv'] },
        multiple: false,
    });

    const handleExport = () => {
        fetch('http://localhost:3001/api/directory')
            .then((res) => res.blob())
            .then((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', 'PatriotPlaceDirectory.csv');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(console.error);
    };

    const shouldExpand = csvData.length > 0 && showPreview;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#b7d6dd] to-[#e0ecec] font-pt-serif pt-0">
            <HomePageHeader />

            {showConfetti && <Confetti recycle={false} numberOfPieces={400} />}

            <main className="flex-1 flex items-center justify-center px-4 py-21">
                <div className={`gap-6 flex flex-col bg-[#467073] text-white p-6 rounded-2xl shadow-xl w-full max-w-6xl ${shouldExpand ? 'min-h-[90vh] overflow-y-auto' : ''}`}>
                    <div className="grid grid-cols-2 gap-6 w-full">
                        <div className="flex p-6 flex-col items-center justify-center w-full max-w-[520px] mx-auto">
                            <h1 className="text-3xl font-bold mb-2">Welcome Admin</h1>
                            <p className="mb-3 text-base">Manage your CSV files in this page.</p>

                            <input
                                id="csv-upload"
                                type="file"
                                accept=".csv"
                                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                                className="hidden"
                            />

                            <div className="flex flex-col gap-3 w-full">
                                <button
                                    onClick={() => document.getElementById('csv-upload')?.click()}
                                    className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-2 px-3 rounded-md hover:bg-[#E1C16E] transition"
                                >
                                    Import CSV <FiDownload size={16} />
                                </button>
                                <button
                                    onClick={handleExport}
                                    className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-2 px-3 rounded-md hover:bg-[#E1C16E] transition"
                                >
                                    Export CSV <FiUpload size={16} />
                                </button>
                                <button
                                    onClick={() => navigate('/admin/messages')}
                                    className="flex items-center justify-center gap-2 bg-[#8cc2c3] text-[#0b2e2e] font-semibold py-2 px-3 rounded-md hover:bg-[#E1C16E] transition"
                                >
                                    View Messages <FiMessageCircle size={16} />
                                </button>
                                <button
                                    onClick={() => navigate('/')}
                                    className="bg-black text-white py-2 px-4 rounded-full mt-4 hover:bg-gray-800"
                                >
                                    Back
                                </button>
                                {successMessage && <p className="mt-3 text-green-400 font-semibold text-sm">{successMessage}</p>}

                                {csvData.length > 0 && (
                                    <button
                                        onClick={() => setShowPreview(!showPreview)}
                                        className="mt-2 flex items-center gap-2 text-sm text-[#E1C16E] hover:text-white transition"
                                    >
                                        {showPreview ? <FiEyeOff /> : <FiEye />} {showPreview ? 'Hide' : 'Show'} Preview
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-center items-center">
                            <div
                                {...getRootProps()}
                                className={`bg-white text-gray-700 p-6 rounded-xl w-[520px] h-[320px] flex flex-col justify-center items-center border-4 border-dashed transition ${
                                    isDragActive ? 'border-green-400' : 'border-gray-400'
                                }`}
                            >
                                <input {...getInputProps()} />
                                <div className="flex flex-col items-center">
                                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl">
                                        <FiDownload size={48} />
                                    </div>
                                    <p className="mt-4 text-center text-sm">
                                        {isDragActive
                                            ? 'Drop the CSV file here...'
                                            : 'Drag & drop a CSV file here, or click Import CSV'}
                                    </p>
                                    {fileName && (
                                        <p className="text-xs mt-2 text-gray-700">Selected: {fileName}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {shouldExpand && (
                        <div className="w-full overflow-auto max-h-[500px] bg-white rounded-xl shadow-inner p-4 text-black">
                            <h2 className="text-lg font-bold mb-3">CSV Preview</h2>
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                <tr>
                                    {Object.keys(csvData[0]).map((key) => (
                                        <th key={key} className="border px-2 py-1 bg-gray-100 text-left font-semibold">
                                            {key}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {csvData.map((row, i) => (
                                    <tr key={i} className="hover:bg-gray-50">
                                        {Object.values(row).map((val, j) => (
                                            <td key={j} className="border px-2 py-1">
                                                {val}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            <HomePageFooter />
        </div>
    );
};

export default AdminPage;
