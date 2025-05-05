import React, { useState, useRef, useEffect } from 'react';
import RequestCard from '../components/RequestCard.tsx';
import RequestForm from '../components/RequestForm.tsx';
import RequestFilter from '../components/RequestFilter.tsx';
import RequestTable from '../components/RequestTable.tsx';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { UserID } from '../components/UserID';
import { useAdminState } from '../components/IsAdmin';
import HomePageHeader from '../components/contact_us_heading.tsx';
import { useSpeech } from "../components/SpeechContext";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
    CartesianGrid,
    PieChart,
    Pie,
    Line,
    LineChart
} from 'recharts';
import HomePageFooter from '../components/home-page-footer';


export type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance' | 'Sanitation' | '';

export type Request = {
    requestID?: number;
    name: string;
    status: string;
    priority: string;
    location: string;
    date: string;
    serviceRequestType: RequestType;
    comments: string;
    requesterID: string;
    assignedEmpID: string;
    employee?: {
        eid: string;
        email: string;
        dept: string;
    };
    EquipmentRequest?: { device: string; quantity: number };
    InterpreterRequest?: { language: string; commMode: string; customLanguage?: string };
    TransportationRequest?: { method: string; numPatients: number };
    MaintenanceRequest?: { equipment: string; lastFixed: string };
    SanitationRequest?: { cleaningType: string; areaType: string };
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const userID = UserID();
    const isAdmin = useAdminState();
    const [open, setOpen] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
    const [sortKey, setSortKey] = useState<keyof Request | ''>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [graphOpen, setGraphOpen] = useState(false);
    const { transcript } = useSpeech();
    const [statsOpen, setStatsOpen] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // turn spoken date into an actual date
    function parseSpokenDate(spokenDate: string): string {
        try {
            console.log("trying to convert " + spokenDate + " to date string");

            // clean up the spoken date (make lowercase, remove commas and periods, etc)
            const cleanedDate = spokenDate.toLowerCase().replace(/[.,]/g, '').replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').trim();

            const timestamp = Date.parse(cleanedDate);
            const date = new Date(timestamp);

            // invalid date
            if (isNaN(date.getTime())) {
                return '';
            }

            return date.toLocaleString();
        } catch {
            return '';
        }
    }

    // update a text field on the create request form
    function updateNewRequestField(field: keyof Request, value: string) {
        setNewRequest(prev => ({
            ...prev,
            [field]: value
        }));
    }

    // update a dropdown field on the create request form
    function setDropdownValue(fieldName: keyof Request, value: string) {
        const select = document.querySelector<HTMLSelectElement>(`select[name="${fieldName}"]`);
        if (!select) return;

        const spoken = value.toLowerCase();

        for (const option of select.options) {
            if (option.value.toLowerCase() === spoken) {
                updateNewRequestField(fieldName, option.value);
                break;
            }
        }
    }

    // update a field that appears after selecting a type of request
    function updateSpecialRequestTypeField(requestType: keyof Request, field: string, value: any) {
        console.log('Running updateSpecialRequestTypeField with', { requestType, field, value });

        // if dropdown, try to match dropdown element by field name
        const select = document.querySelector<HTMLSelectElement>(`select[name="${field}"]`);

        if (select) {
            console.log('Detected dropdown for field', field);
            const spoken = value.toLowerCase();

            for (const option of select.options) {
                if (option.value.toLowerCase() === spoken) {
                    setNewRequest(prev => ({
                        ...prev,
                        [requestType]: {
                            ...((prev[requestType] as object) ?? {}),
                            [field]: option.value
                        }
                    }));
                    return;
                }
            }

            console.log('Dropdown option not found for', field, 'with value', value);
        }
        else {
            // text field fallback
            console.log('Detected text field for field', field);
            setNewRequest(prev => ({
                ...prev,
                [requestType]: {
                    ...((prev[requestType] as object) ?? {}),
                    [field]: value
                }
            }));
        }
    }

    // handle voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();

        if (normalized.includes)

        // open create request form
        if (normalized.includes('create new request')) {
            setOpen(true);
        }
        // commands for form fields:
        else if (normalized.includes('set full name')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set full name /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set full name')) {
                console.log('set full name command running');
                console.log('value: ' + value);

                updateNewRequestField('name', value);
            }
        }
        else if (normalized.includes('set location')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set location /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set location')) {
                console.log('set location command running');
                console.log('value: ' + value);

                setDropdownValue('location', value);
            }
        }
        else if (normalized.includes('set service request type')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set service request type /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set service request type')) {
                console.log('set service request type command running');
                console.log('value: ' + value);

                setDropdownValue('serviceRequestType', value);
            }
        }
        else if (normalized.includes('set date')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set date /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set date')) {
                console.log('set date command running');
                console.log('value: ' + parseSpokenDate(value));

                updateNewRequestField('date', parseSpokenDate(value));
            }
        }
        else if (normalized.includes('set priority')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set priority /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set priority')) {
                console.log('set priority command running');
                console.log('value: ' + value);

                setDropdownValue('priority', value);
            }
        }
        else if (normalized.includes('set status')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set status /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set status')) {
                console.log('set status command running');
                console.log('value: ' + value);

                setDropdownValue('status', value);
            }
        }
        else if (normalized.includes('set device')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set device /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set device')) {
                console.log('set device command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('EquipmentRequest', 'device', value);
            }
        }
        else if (normalized.includes('set quantity')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set quantity /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set quantity')) {
                console.log('set quantity command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('EquipmentRequest', 'quantity', Number(value));
            }
        }
        else if (normalized.includes('set language')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set language /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set language')) {
                console.log('set language command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('InterpreterRequest', 'language', value);
            }
        }
        else if (normalized.includes('set preferred communication mode')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set preferred communication mode /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set preferred communication mode')) {
                console.log('set preferred communication mode command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('InterpreterRequest', 'commMode', value);
            }
        }
        else if (normalized.includes('set number of patients')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set number of patients /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set number of patients')) {
                console.log('set number of patients command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('TransportationRequest', 'numPatients', Number(value));
            }
        }
        else if (normalized.includes('set broken item')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set broken item /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set broken item')) {
                console.log('set broken item command running');
                console.log('value: ' + value);

                updateSpecialRequestTypeField('MaintenanceRequest', 'equipment', value);
            }
        }
        else if (normalized.includes('set last fixed')) {
            // get value without commas or periods
            const value = normalized.replace(/.*set broken item /, '').trim().replace(/[.,]/g, '');

            if (value && !value.includes('set broken item')) {
                console.log('set broken item command running');
                console.log('value: ' + parseSpokenDate(value));

                updateSpecialRequestTypeField('MaintenanceRequest', 'lastFixed', parseSpokenDate(value));
            }
        }
        else if (normalized.includes('set comments')) {
            const value = normalized.replace(/.*set comments /, '').trim();

            if (value && !value.includes('set comments')) {
                console.log('set comments command running');
                console.log('value: ' + value);

                updateNewRequestField('comments', value);
            }
        }
        // commands for pressing form buttons:
        else if (normalized.includes('cancel')) {
            setOpen(false);
        }
        else if (normalized.includes('submit request')) {
            if (open) {
                handleSubmitForm(new Event('submit') as unknown as React.FormEvent<HTMLFormElement>);
            }
        }
        // commands for opening filters tab and changing filters:
        else if (normalized.includes('open filters')) {
            setFilterOpen(true);
        }
        else if (normalized.includes('open status')) {
            document.getElementById('filter-status')?.setAttribute('open', '');
        }
        else if (normalized.includes('close status')) {
            document.getElementById('filter-status')?.removeAttribute('open');
        }
        else if (normalized.includes('open request type')) {
            document.getElementById('filter-serviceRequestType')?.setAttribute('open', '');
        }
        else if (normalized.includes('close request type')) {
            document.getElementById('filter-serviceRequestType')?.removeAttribute('open');
        }
        else if (normalized.includes('open location')) {
            document.getElementById('filter-location')?.setAttribute('open', '');
        }
        else if (normalized.includes('close location')) {
            document.getElementById('filter-location')?.removeAttribute('open');
        }
        else if (normalized.includes('open priority')) {
            document.getElementById('filter-priority')?.setAttribute('open', '');
        }
        else if (normalized.includes('close priority')) {
            document.getElementById('filter-priority')?.removeAttribute('open');
        }
        else if (normalized.includes('open date range')) {
            document.getElementById('filter-dateRange')?.setAttribute('open', '');
        }
        else if (normalized.includes('close date range')) {
            document.getElementById('filter-dateRange')?.removeAttribute('open');
        }
        // command for selecting/deselecting options under the dropdowns on the filters tab
        else if (normalized.includes('select')) {
            if (normalized.includes('deselect')) {
                // get value without commas or periods
                const value = normalized.replace(/.*deselect /, '').trim().replace(/[.,]/g, '');

                // if they're trying to deselect something other than the start or end date
                if (!value.includes('start date') && !value.includes('end date')) {
                    const inputs = document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
                    for (const input of inputs) {
                        if (input.value.toLowerCase() === value.toLowerCase()) {
                            if (input.checked) {
                                input.click();
                            }
                            break;
                        }
                    }
                }
            }
            else {
                // get value without commas or periods
                const value = normalized.replace(/.*select /, '').trim().replace(/[.,]/g, '');

                // if they're trying to select something other than the start or end date
                if (!value.includes('start date') && !value.includes('end date')) {
                    const inputs = document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
                    for (const input of inputs) {
                        if (input.value.toLowerCase() === value.toLowerCase()) {
                            if (!input.checked) {
                                input.click();
                            }
                            break;
                        }
                    }
                }
            }
        }
        else if (normalized.includes('apply filters')) {
            const buttons = document.querySelectorAll('button');
            for (const button of buttons) {
                if (button.textContent?.toLowerCase().includes('apply filters')) {
                    button.click();
                    break;
                }
            }
        }
        else if (normalized.includes('clear filters')) {
            const buttons = document.querySelectorAll('button');
            for (const button of buttons) {
                if (button.textContent?.toLowerCase().includes('clear filters')) {
                    button.click();
                    break;
                }
            }
        }
        else if (normalized.includes('close filters')) {
            setFilterOpen(false);
        }
        // commands for changing dashboard view:
        else if (normalized.includes('card view')) {
            setViewMode('card')
        }
        else if (normalized.includes('table view')) {
            setViewMode('table')
        }
        else if (normalized.includes('sort name ascending')) {
            setSortKey('name');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort name descending')) {
            setSortKey('name');
            setSortOrder('desc');
        }
        else if (normalized.includes('sort date ascending')) {
            setSortKey('date');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort date descending')) {
            setSortKey('date');
            setSortOrder('desc');
        }
        else if (normalized.includes('sort location ascending')) {
            setSortKey('location');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort location descending')) {
            setSortKey('location');
            setSortOrder('desc');
        }
        else if (normalized.includes('sort type ascending')) {
            setSortKey('serviceRequestType');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort type descending')) {
            setSortKey('serviceRequestType');
            setSortOrder('desc');
        }
        else if (normalized.includes('sort status ascending')) {
            setSortKey('status');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort status descending')) {
            setSortKey('status');
            setSortOrder('desc');
        }
        else if (normalized.includes('sort priority ascending')) {
            setSortKey('priority');
            setSortOrder('asc');
        }
        else if (normalized.includes('sort priority descending')) {
            setSortKey('priority');
            setSortOrder('desc');
        }
        else if (normalized.includes("open graph")) {
            setGraphOpen(true);
        }
        else if (normalized.includes("close graph")) {
            setGraphOpen(false);
            setStatsOpen(false);
        }
        else if (normalized.includes("open stats")) {
            setStatsOpen(true);
            setGraphOpen(false);
        }
        else if (normalized.includes("close stats")) {
            setStatsOpen(false);
        }
    }, [transcript]);

    useEffect(() => {
        if (isAdmin !== null) {
            const fetchRequests = async () => {
                try {
                    const res = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) {
                            setRequests(data);
                            setFilteredRequests(data);
                        } else {
                            console.warn('Unexpected response:', data);
                        }
                    } else {
                        console.error('Fetch failed');
                    }
                } catch (err) {
                    console.error('Fetch error:', err);
                }
            };
            fetchRequests();
        }
    }, [userID, isAdmin]);

    const sortRequests = (reqs: Request[]) => {
        console.log("sorting");
        if (!sortKey) return reqs;
        return [...reqs].sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];
            if (!aValue || !bValue) return 0;
            return sortOrder === 'asc'
                ? String(aValue).localeCompare(String(bValue))
                : String(bValue).localeCompare(String(aValue));
        });
    };

    const getDefaultRequest = (): Request => ({
        name: '',
        status: 'Unassigned',
        priority: '',
        location: '',
        date: '',
        serviceRequestType: '',
        comments: '',
        requesterID: userID || '',
        assignedEmpID: userID || '',
        EquipmentRequest: { device: '', quantity: 0 },
        InterpreterRequest: { language: '', commMode: '', customLanguage: '' },
        TransportationRequest: { method: '', numPatients: 0 },
        MaintenanceRequest: { equipment: '', lastFixed: '' },
        SanitationRequest: { cleaningType: '', areaType: '' },
    });

    const [newRequest, setNewRequest] = useState<Request>(getDefaultRequest());

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setNewRequest(prev => {
            const updatedRequest: Request = { ...prev };

            if (name === 'assignedEmpID') {
                updatedRequest.assignedEmpID = value;
                return updatedRequest;
            }

            switch (prev.serviceRequestType) {
                case 'Equipment':
                    if (name === 'device' || name === 'quantity') {
                        updatedRequest.EquipmentRequest = {
                            device: name === 'device' ? value : prev.EquipmentRequest?.device ?? '',
                            quantity: name === 'quantity' ? Number(value) : prev.EquipmentRequest?.quantity ?? 0,
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Interpreter':
                    if (['language', 'commMode', 'customLanguage'].includes(name)) {
                        updatedRequest.InterpreterRequest = {
                            language: name === 'language' ? value : prev.InterpreterRequest?.language ?? '',
                            commMode: name === 'commMode' ? value : prev.InterpreterRequest?.commMode ?? '',
                            customLanguage: name === 'customLanguage' ? value : prev.InterpreterRequest?.customLanguage ?? '',
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Transportation':
                    if (name === 'method' || name === 'numPatients') {
                        updatedRequest.TransportationRequest = {
                            method: name === 'method' ? value : prev.TransportationRequest?.method ?? '',
                            numPatients: name === 'numPatients' ? Number(value) : prev.TransportationRequest?.numPatients ?? 0,
                        };
                        return updatedRequest;
                    }
                    break;

                case 'Maintenance':
                    if (name === 'equipment' || name === 'lastFixed') {
                        updatedRequest.MaintenanceRequest = {
                            equipment: name === 'equipment' ? value : prev.MaintenanceRequest?.equipment ?? '',
                            lastFixed: name === 'lastFixed' ? value : prev.MaintenanceRequest?.lastFixed ?? '',
                        };
                        return updatedRequest;
                    }
                    break;
                case 'Sanitation':
                    if (name === 'cleaningType' || name === 'areaType') {
                        updatedRequest.SanitationRequest = {
                            cleaningType: name === 'cleaningType' ? value : prev.SanitationRequest?.cleaningType ?? '',
                            areaType: name === 'areaType' ? value : prev.SanitationRequest?.areaType ?? '',
                        };
                        return updatedRequest;
                    }
                    break;
            }

            return {
                ...prev,
                [name]: value,
            };
        });
    };


    const handleCloseForm = () => {
        setOpen(false);
    };

    useEffect(() => {
        if (!open) {
            setNewRequest(getDefaultRequest());
        }
    }, [open]);

    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        const employeeID = newRequest.assignedEmpID || userID;
        const commonFields = {
            name: newRequest.name,
            priority: newRequest.priority,
            location: newRequest.location,
            status: newRequest.status,
            date: newRequest.date,
            comments: newRequest.comments,
            employeeID: employeeID,
            ...(newRequest.requestID && { requestID: newRequest.requestID }),
        };

        let endpoint = 'http://localhost:3001';
        let fullForm: Record<string, unknown> = {};

        switch (newRequest.serviceRequestType) {
            case 'Equipment':
                endpoint += '/api/equipmentRequest';
                fullForm = {
                    ...commonFields,
                    device: newRequest.EquipmentRequest?.device,
                    quantity: newRequest.EquipmentRequest?.quantity,
                };
                break;
            case 'Interpreter':
                endpoint += '/api/interpreterRequest';
                fullForm = {
                    ...commonFields,
                    language: newRequest.InterpreterRequest?.language === 'Other'
                        ? newRequest.InterpreterRequest?.customLanguage
                        : newRequest.InterpreterRequest?.language,
                    commMode: newRequest.InterpreterRequest?.commMode,
                };
                break;
            case 'Transportation':
                endpoint += '/api/transportationRequest';
                fullForm = { ...commonFields, ...newRequest.TransportationRequest };
                break;
            case 'Maintenance':
                endpoint += '/api/maintenanceRequest';
                fullForm = { ...commonFields, ...newRequest.MaintenanceRequest };
                break;
            case 'Sanitation':
                endpoint += '/api/sanitationRequest';
                fullForm = { ...commonFields, ...newRequest.SanitationRequest };
                break;
        }

        console.log("full form: ", fullForm);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fullForm),
        });
        console.log("response is: ", response);

        if (response.ok) {
            const serviceRes = await fetch(`/api/serviceRequest?isAdmin=${isAdmin}&eid=${userID}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });
            if (serviceRes.ok) {
                const updatedRequests= await serviceRes.json();
                setRequests(updatedRequests);
                setFilteredRequests(updatedRequests);
            }
        }

        setNewRequest(getDefaultRequest());
        setOpen(false);
    };

    const deleteCard = (id: number) => {
        fetch('/api/deleteRequest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestID: id }),
        }).then(res => {
            if (res.ok) {
                setRequests(prev => prev.filter(r => r.requestID !== id));
                setFilteredRequests(prev => prev.filter(r => r.requestID !== id));
            }
            })
            .catch((error) => {
                console.error('Error deleting card:', error);
        });
    };

    const editCard = (req: Request) => {
        setNewRequest(req);
        setOpen(true);
    };

    const countNumOfEachStatus = () => {
        const counts = { Unassigned: 0, Assigned: 0, Working: 0, Done: 0 };

        filteredRequests.forEach((req) => {
            if (req.status in counts) {
                counts[req.status as keyof typeof counts]++;
            }
        });

        return [
            { status: 'Unassigned', count: counts.Unassigned },
            { status: 'Assigned', count: counts.Assigned },
            { status: 'Working', count: counts.Working },
            { status: 'Done', count: counts.Done },
        ];
    };

    //Get data for the service type statistics
    const serviceTypeStats = () => {
        const typeCounts: Record<string, number> = {};

        filteredRequests.forEach((req) => {
            const type = req.serviceRequestType || 'Unknown';
            typeCounts[type] = (typeCounts[type] || 0) + 1;
        });

        return Object.entries(typeCounts).map(([type, count]) => ({
            type,
            count,
        }));
    };

    //Gets data for the date statistics
    const dateStats = () => {
        const counts: Record<string, number> = {};

        filteredRequests.forEach(req => {
            if (req.date) {
                const date = new Date(req.date).toLocaleDateString();
                counts[date] = (counts[date] || 0) + 1;
            }
        });

        // Convert to array and sort by date
        return Object.entries(counts)
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    };


    const barGraphColor = (status: string) => {
        switch (status) {
            case 'Unassigned': return '#6C767DFF';
            case 'Assigned': return '#006FFFFF';
            case 'Working': return '#FFCD07FF';
            case 'Done': return '#28A757FF';
            default: return '#8884D8FF';
        }
    };

    const pieChartColor = (type: string) => {
        switch (type) {
            case 'Equipment': return '#848BD8FF';
            case 'Interpreter': return '#82CA9DFF';
            case 'Transportation': return '#FFC658FF';
            case 'Maintenance': return '#FF7F50FF';
            case 'Sanitation': return '#A4DE6CFF';
            default: return '#D0ED57FF';
        }
    };

    const statusStatsData = countNumOfEachStatus();
    const serviceTypeStatsData = serviceTypeStats();
    const dateStatsData = dateStats();

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes('scroll up') && scrollRef.current) {
            scrollRef.current.scrollBy({ top: -200, behavior: 'smooth' }); // Scroll up by 100 pixels
        }

        if (normalized.includes('scroll down') && scrollRef.current) {
            scrollRef.current.scrollBy({ top: 200, behavior: 'smooth' }); // Scroll down by 100 pixels
        }
    }, [transcript]);

    return (
        <div className="h-screen p-0 bg-[#D2DDD8] flex flex-col gap-6 overflow-hidden">
            <div className="py-2 mt-0 pt-0">
                <HomePageHeader />
            </div>

            <div className="flex items-center justify-between px-2 relative">
                <div className="flex gap-2 items-center">
                    <div className="relative">
                        <button
                            onClick={() => {
                                setFilterOpen(prev => !prev);
                                if (!filterOpen) {//Close other pop ups
                                    setGraphOpen(false);
                                    setStatsOpen(false);
                                }
                            }}
                            className={`px-4 py-2 rounded-md bg-[#1D2D24] text-white hover:bg-[#6d9396] transition ${filterOpen ? 'bg-[#6d9396]' : ''}`}

                        >
                            {filterOpen ? 'Close Filters' : 'Filter'}
                        </button>
                        {filterOpen && (
                            <div className="absolute mt-2 z-50 w-64 bg-white rounded-lg shadow-lg p-4">
                                <RequestFilter
                                    requests={requests}
                                    filteredRequests={filteredRequests}
                                    setFilteredRequests={setFilteredRequests}
                                    closeFilter={() => setFilterOpen(false)}
                                />
                            </div>
                        )}
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => {
                                setGraphOpen(prev => !prev);
                                if (!graphOpen) {  //Close other pop ups
                                    setFilterOpen(false);
                                    setStatsOpen(false);
                                }
                            }}

                            className={`px-4 py-2 rounded-md bg-[#1D2D24] text-white hover:bg-[#6d9396] transition ${graphOpen ? 'bg-[#6d9396]' : ''}`}

                        >
                            {graphOpen ? 'Close Graphs' : 'Graphs'}
                        </button>
                        {graphOpen && (
                            <div className="absolute mt-2 z-50 w-[75rem] bg-white rounded-lg shadow-lg p-4 flex gap-4">
                                <div className="h-60 w-1/3">
                                    <h3 className="text-center text-md font-semibold mb-2 text-[#1D2D24]">Request Status</h3>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={statusStatsData}
                                            layout="horizontal"
                                            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="status" tick={{ fontSize: 12 }} height={40} interval={0} />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip />
                                            <Bar dataKey="count" name="Status Count" minPointSize={3}>
                                                {statusStatsData.map((element, num) => (
                                                    <Cell key={`cell-${num}`} fill={barGraphColor(element.status)} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="h-60 w-1/3">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <h3 className="text-center text-md font-semibold mb-2 text-[#1D2D24]">Request Type</h3>
                                        <PieChart>
                                            <Tooltip />
                                            <Pie
                                                data={serviceTypeStatsData}
                                                dataKey="count"
                                                nameKey="type"
                                                outerRadius={80}
                                                fill="#8884d8"
                                                label={(entry) => entry.type}
                                            >
                                                {serviceTypeStatsData.map((element, num) => (
                                                    <Cell key={`cell-${num}`} fill={pieChartColor(element.type)} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="h-60 w-1/3">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <h3 className="text-center text-md font-semibold mb-2 text-[#1D2D24]">Request Timeline</h3>
                                        <LineChart data={dateStatsData}
                                            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip />
                                            <Line
                                                type="monotone"
                                                dataKey="count"
                                                stroke="#8884d8"
                                                strokeWidth={3}
                                                activeDot={{ r: 8 }}
                                            />

                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                        )}
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => {
                                setStatsOpen(prev => !prev);
                                if (!statsOpen) {  //Close other pop ups
                                    setFilterOpen(false);
                                    setGraphOpen(false);
                                }
                            }}

                            className={`px-4 py-2 rounded-md bg-[#1D2D24] text-white hover:bg-[#6d9396] transition ${statsOpen ? 'bg-[#6d9396]' : ''}`}

                        >
                            {statsOpen ? 'Close Stats' : 'Stats'}
                        </button>
                        {statsOpen && (
                            <div className="absolute mt-2 z-50 w-[45rem] bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-xl font-bold mb-4 text-center text-[#1D2D24]">Service Request Stats</h2>

                                <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div className="bg-[#f5f5f5] rounded-lg p-4 border border-gray-300">
                                        <h3 className="text-lg font-semibold mb-2 text-[#1D2D24] underline underline-offset-4">Priority</h3>
                                        <ul className="space-y-1">
                                            {['Low', 'Medium', 'High', 'Emergency'].map((priority) => {
                                                const count = filteredRequests.filter(req => req.priority === priority).length;
                                                return (
                                                    <li key={priority} className="flex justify-between">
                                                        <span>{priority}</span>
                                                        <span className="font-bold">{count}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                    <div className="bg-[#f5f5f5] rounded-lg p-4 border border-gray-300">
                                        <h3 className="text-lg font-semibold mb-2 text-[#1D2D24] underline underline-offset-4">Type</h3>
                                        <ul className="space-y-1">
                                            {['Equipment', 'Interpreter', 'Transportation', 'Maintenance', 'Sanitation'].map((type) => {
                                                const count = filteredRequests.filter(req => req.serviceRequestType === type).length;
                                                return (
                                                    <li key={type} className="flex justify-between">
                                                        <span>{type}</span>
                                                        <span className="font-bold">{count}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                    <div className="bg-[#f5f5f5] rounded-lg p-4 border border-gray-300">
                                        <h3 className="text-lg font-semibold mb-2 text-[#1D2D24] underline underline-offset-4">Status</h3>
                                        <ul className="space-y-1">
                                            {['Unassigned', 'Assigned', 'Working', 'Done'].map((status) => {
                                                const count = filteredRequests.filter(req => req.status === status).length;
                                                return (
                                                    <li key={status} className="flex justify-between">
                                                        <span>{status}</span>
                                                        <span className="font-bold">{count}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>


                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode('card')}
                            className={`px-4 py-2 rounded-md ${viewMode === 'card' ? 'bg-[#6d9396] text-white' : 'bg-[#1D2D24] text-white'}`}
                        >
                            Card View
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-4 py-2 rounded-md ${viewMode === 'table' ? 'bg-[#6d9396] text-white' : 'bg-[#1D2D24] text-white'}`}
                        >
                            Table View
                        </button>
                    </div>
                </div>


                <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                    <DialogPrimitive.Trigger className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition">
                        Create New Request
                    </DialogPrimitive.Trigger>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
                    <DialogPrimitive.Content onEscapeKeyDown={handleCloseForm} className="fixed z-50 inset-0 flex items-center justify-center p-4">
                        <RequestForm
                            newRequest={newRequest}
                            handleInputChange={handleInputChange}
                            handleSubmitForm={handleSubmitForm}
                            handleCloseForm={handleCloseForm}
                        />
                        <DialogPrimitive.Close/>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Root>
            </div>

            <div className="px-2 text-2xl font-semibold text-black">Request Dashboard</div>

            <div className="m-2 mb-4 bg-white rounded-md overflow-y-scroll overflow-x-auto" ref={scrollRef}>
                {viewMode === 'card' ? (
                    <div className="grid grid-cols-3 gap-4 p-4" >
                        {sortRequests(filteredRequests).map((request, index) => (
                            <RequestCard
                                key={`${request?.requestID ?? 'req'}-${index}`}
                                request={request}
                                deleteCard={deleteCard}
                                setOpen={setOpen}
                                setNewRequest={setNewRequest}
                            />
                        ))}
                    </div>
                ) : (
                    <RequestTable
                        requests={sortRequests(filteredRequests)}
                        deleteCard={deleteCard}
                        editCard={editCard}
                        sortKey={sortKey}
                        sortOrder={sortOrder}
                        setSortKey={setSortKey}
                        setSortOrder={setSortOrder}
                    />
                )}
            </div>

            <footer className="mt-auto">
                <HomePageFooter />
            </footer>
        </div>
    );
};

export default RequestDashboard;
