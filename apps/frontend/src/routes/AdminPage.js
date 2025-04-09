import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
var AdminPage = function () {
    var _a = useState([]), csvData = _a[0], setCsvData = _a[1];
    var _b = useState(''), fileName = _b[0], setFileName = _b[1];
    var navigate = useNavigate();
    //Imports CSV file to database
    var handleCSVUpload = function (event) {
        var _a;
        var csv = (_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0];
        if (!csv)
            return;
        setFileName(csv.name);
        var reader = new FileReader();
        reader.onload = function () {
            var csvData = reader.result;
            var parsedCSV = parseCSV(csvData);
            setCsvData(parsedCSV);
            fetch("http://localhost:3001/api/directory", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(parsedCSV),
            })
                .then(function (response) { return response.json(); })
                .catch(function (error) {
                console.error("Error importing CSV:", error);
            });
        };
        reader.readAsText(csv);
    };
    //Parses the CSV file and updates the headers
    var parseCSV = function (csvText) {
        var lines = csvText.trim().split('\n');
        var currentHeaders = lines[0].split(',').map(function (m) { return m.trim().toLowerCase(); });
        var map = {
            'department/service': 'deptName',
            'building': 'building',
            'floor': 'floor',
            'roomnumber': 'room',
        };
        var fixedHeaders = currentHeaders.map(function (m) { return map[m] || m; });
        return lines.slice(1).map(function (line) {
            var data = line.split(',');
            var row = {};
            fixedHeaders.forEach(function (num, index) {
                var _a;
                row[num] = ((_a = data[index]) === null || _a === void 0 ? void 0 : _a.trim()) || '';
            });
            return row;
        });
    };
    //Exports CSV file recieved from datbase
    var handleExport = function () {
        // Fetch the CSV file from the server
        fetch("http://localhost:3001/api/directory")
            .then(function (response) { return response.blob(); })
            .then(function (blob) {
            var url = window.URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'PatriotPlaceDirectory.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        })
            .catch(function (error) {
            console.error("Error exporting CSV:", error);
        });
    };
    return (_jsxs("div", { className: "min-h-screen w-full flex items-center justify-center bg-cover bg-center relative", style: { backgroundImage: "url('/hospitalblurry.jpg')" }, children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-white/10 to-[#b5d6e6b3] z-0" }), _jsxs("div", { className: "relative z-10 w-full max-w-md bg-[#98aad2e6] text-[#1e2749] rounded-3xl px-8 py-10 shadow-lg", children: [_jsx("h2", { className: "text-3xl font-bold text-center mb-4", children: "Admin Page" }), _jsx("h3", { className: "text-xl font-semibold text-center mb-6", children: "Manage CSV Data" }), _jsxs("div", { className: "flex flex-col items-center space-y-2 mb-6", children: [_jsx("input", { id: "csv-file", type: "file", accept: ".csv", onChange: handleCSVUpload, className: "hidden" }), _jsx("button", { onClick: function () { var _a; return (_a = document.getElementById('csv-file')) === null || _a === void 0 ? void 0 : _a.click(); }, className: "w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition", children: "Import CSV" }), fileName && (_jsxs("p", { className: "text-sm text-[#1e2749]/80", children: ["Selected file: ", fileName] }))] }), csvData.length > 0 && (_jsxs("div", { className: "bg-white rounded-lg shadow-md p-4 mb-6 overflow-x-auto max-h-60 overflow-y-auto", children: [_jsx("h4", { className: "text-base font-semibold mb-2", children: "Data Successfully imported:" }), _jsxs("table", { className: "w-full text-sm border-collapse", children: [_jsx("thead", { children: _jsx("tr", { children: Object.keys(csvData[0]).map(function (header, idx) { return (_jsx("th", { className: "border px-2 py-1 bg-[#f2f2f2] text-left", children: header }, idx)); }) }) }), _jsx("tbody", { children: csvData.map(function (row, rowIndex) { return (_jsx("tr", { children: Object.values(row).map(function (value, cellIndex) { return (_jsx("td", { className: "border px-2 py-1 bg-[#fafafa]", children: value }, cellIndex)); }) }, rowIndex)); }) })] })] })), _jsxs("div", { className: "space-y-4", children: [_jsx("button", { onClick: handleExport, className: "w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition", children: "Export CSV" }), _jsx("button", { onClick: function () { return navigate('/'); }, className: "w-full h-12 rounded-full bg-[#1e2749] text-white font-semibold hover:bg-[#35408f] transition", children: "Back to Home" })] })] })] }));
};
export default AdminPage;
