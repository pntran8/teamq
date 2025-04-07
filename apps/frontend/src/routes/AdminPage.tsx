import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPage.css';

interface CSVRow {
    [key: string]: string;
}

const AdminPage: React.FC = () => {
    const [csvData, setCsvData] = useState<CSVRow[]>([]);
    const [fileName, setFileName] = useState<string>(''); // For displaying the selected file name
    const navigate = useNavigate();

    // Handle CSV File Upload
    const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFileName(file.name); // Set the file name to display

        const reader = new FileReader();
        reader.onload = () => {
            const fileContent = reader.result as string;
            const parsedData = parseCSV(fileContent);
            setCsvData(parsedData);
        };
        reader.readAsText(file);
    };

    // Basic CSV Parsing Logic
    const parseCSV = (csvText: string): CSVRow[] => {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(',');

        const result: CSVRow[] = lines.slice(1).map((line) => {
            const values = line.split(',');
            const row: CSVRow = {};
            headers.forEach((header, index) => {
                row[header] = values[index] || ''; // Map headers to values
            });
            return row;
        });

        return result;
    };

    // Handle CSV Export
    const handleExport = () => {
        if (csvData.length === 0) {
            alert('No data to export.');
            return;
        }

        const headers = Object.keys(csvData[0]);
        const csvContent = [
            headers.join(','), // Header row
            ...csvData.map((row) => headers.map((header) => row[header]).join(',')), // Data rows
        ]
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'admin_data_export.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="adminPage">
            <div className="form-container">
                <h2>Admin Page</h2>
                <h3>Manage CSV Data</h3>

                <div className="file-upload-container">
                    {/* Hidden file input styled to look like a button */}
                    <input
                        id="csv-file"
                        type="file"
                        accept=".csv"
                        onChange={handleCSVUpload}
                        className="file-input"
                    />
                    <button
                        className="submit-button"
                        onClick={() => document.getElementById('csv-file')?.click()}
                    >
                        Import CSV
                    </button>
                    {fileName && <p className="file-name">Selected file: {fileName}</p>}
                </div>

                <div className="button-container">
                    <button onClick={handleExport} className="submit-button">
                        Export CSV
                    </button>
                </div>

                {/* CSV Preview */}
                {csvData.length > 0 && (
                    <div className="csv-preview">
                        <h3>Preview Data:</h3>
                        <table>
                            <thead>
                            <tr>
                                {Object.keys(csvData[0]).map((header, idx) => (
                                    <th key={idx}>{header}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {csvData.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {Object.values(row).map((value, cellIndex) => (
                                        <td key={cellIndex}>{value}</td>
                                    ))}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Back to Home */}
                <div className="button-container">
                    <button onClick={() => navigate('/')} className="submit-button">
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
