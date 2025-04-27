import React, { useState, useEffect } from 'react';
import RequestCard from '../components/RequestCard';
import RequestForm from '../components/RequestForm';
import RequestFilter from '../components/RequestFilter';
import RequestTable from '../components/RequestTable';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { UserID } from '../components/UserID';
import { useAdminState } from '../components/IsAdmin';
import HomePageHeader from '../components/contact_us_heading.tsx';
import { useSpeech } from "../components/SpeechContext";

export type RequestType = 'Equipment' | 'Interpreter' | 'Transportation' | 'Maintenance' | '';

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

    EquipmentRequest?: { device: string; quantity: number };
    InterpreterRequest?: { language: string; commMode: string; customLanguage?: string };
    TransportationRequest?: { method: string; numPatients: number };
    MaintenanceRequest?: { equipment: string; lastFixed: string };
};

const RequestDashboard: React.FC = () => {
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const userID = UserID();
    const isAdmin = useAdminState();
    const [open, setOpen] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
    const { transcript } = useSpeech();

    // turn spoken date into an actual date
    function parseSpokenDateToDate(spokenDate: string): Date | null {
        try {
            console.log("trying to convert " + spokenDate + " to date");

            // clean up the spoken date (make lowercase, remove commas and periods, etc)
            const cleanedDate = spokenDate.toLowerCase().replace(/[.,]/g, '').replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').trim();

            const timestamp = Date.parse(cleanedDate);
            const date = new Date(timestamp);
            if (isNaN(date.getTime())) return null; // invalid date
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const hours = date.getHours();   // 0–23
            const minutes = date.getMinutes(); // 0–59
            return date;
        } catch {
            return null;
        }
    }

    // turn spoken date into properly formatted date string
    function parseSpokenDateToString(spokenDate: string): string | null {
        try {
            console.log("trying to convert " + spokenDate + " to string date");

            // clean up the spoken date (make lowercase, remove commas and periods, etc)
            const cleanedDate = spokenDate.toLowerCase().replace(/[.,]/g, '').replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').trim();

            const timestamp = Date.parse(cleanedDate);
            const date = new Date(timestamp);
            // if invalid date
            if (isNaN(date.getTime())) return null;
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            return formattedDate;
        } catch {
            return null;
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

    // handle voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();
        // open create request form
        if (normalized.includes('create new request')) {
            setOpen(true);
        }
        // commands for form fields:
        else if (normalized.includes('set full name')) {
            const value = normalized.replace(/.*set full name /, '').trim();
            if (value && !value.includes('set full name')) {
                updateNewRequestField('name', value);
            }
        }
        else if (normalized.includes('set location')) {
            const value = normalized.replace(/.*set location /, '').trim();
            if (value && !value.includes('set location')) {
                setDropdownValue('location', value);
            }
        }
        else if (normalized.includes('set service request type')) {
            const value = normalized.replace(/.*set service request type /, '').trim();
            if (value && !value.includes('set service request type')) {
                setDropdownValue('serviceRequestType', value);
            }
        }
        else if (normalized.includes('set date')) {
            const value = normalized.replace(/.*set date /, '').trim();
            if (value && !value.includes('set date')) {
                console.log("set date: " + parseSpokenDateToDate(value));
                updateNewRequestField('date', parseSpokenDateToDate(value));
            }
        }
        else if (normalized.includes('set priority')) {
            const value = normalized.replace(/.*set priority /, '').trim();
            if (value && !value.includes('set priority')) {
                setDropdownValue('priority', value);
            }
        }
        else if (normalized.includes('set status')) {
            const value = normalized.replace(/.*set status /, '').trim();
            if (value && !value.includes('set status')) {
                setDropdownValue('status', value);
            }
        }
        else if (normalized.includes('set comments')) {
            const value = normalized.replace(/.*set comments /, '').trim();
            if (value && !value.includes('set comments')) {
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
                const value = normalized.replace(/.*deselect /, '').trim();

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
                // if they're trying to select a start date
                else if (value.includes('start date')) {
                    const value = normalized.replace('start date', '').trim();

                    // clear here
                    setFilteredRequests(prev => ({
                        ...prev,
                        ["startDate"]: ''
                    }));
                }
                // if they're trying to select an end date
                else if (value.includes('end date')) {
                    const value = normalized.replace('end date', '').trim();

                    // clear here
                    setFilteredRequests(prev => ({
                        ...prev,
                        ["endDate"]: ''
                    }));
                }
            }
            else {
                const value = normalized.replace(/.*select /, '').trim();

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

    const [newRequest, setNewRequest] = useState<Request>({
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
    });

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setNewRequest(prev => {
            const updatedRequest: Request = { ...prev };

            if (name === 'assignedEmpID') {
                return {
                    ...prev,
                    assignedEmpID: value
                };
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
            }

            console.log("lkjdlkajsdflj: ", {
                ...prev,
                [name]: value,
            })
            return {
                ...prev,
                [name]: value,
            };
        });
    };

    function getDefaultRequest(): Request {
        return {
            name: '',
            status: 'Unassigned',
            priority: '',
            location: '',
            date: '',
            serviceRequestType: '',
            comments: '',
            requesterID: userID || '',
            assignedEmpID: userID || '',
            EquipmentRequest: {
                device: '',
                quantity: 0,
            },
            InterpreterRequest: {
                language: '',
                commMode: '',
                customLanguage: '',
            },
            TransportationRequest: {
                method: '',
                numPatients: 0,
            },
            MaintenanceRequest: {
                equipment: '',
                lastFixed: '',
            },
        };
    }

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

        const employeeID = newRequest.assignedEmpID ? newRequest.assignedEmpID : userID;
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
                    language:
                        newRequest.InterpreterRequest?.language === 'Other'
                            ? newRequest.InterpreterRequest?.customLanguage
                            : newRequest.InterpreterRequest?.language,
                    commMode: newRequest.InterpreterRequest?.commMode,
                };
                break;
            case 'Transportation':
                endpoint += '/api/transportationRequest';
                fullForm = {
                    ...commonFields,
                    method: newRequest.TransportationRequest?.method,
                    numPatients: newRequest.TransportationRequest?.numPatients,
                };
                break;
            case 'Maintenance':
                endpoint += '/api/maintenanceRequest';
                fullForm = {
                    ...commonFields,
                    equipment: newRequest.MaintenanceRequest?.equipment,
                    lastFixed: newRequest.MaintenanceRequest?.lastFixed,
                };
                break;
        }

        console.log("full form: ", fullForm);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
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

    const deleteCard = (requestID: number) => {
        fetch('/api/deleteRequest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestID }),
        })
            .then(response => {
                if (response.ok) {
                    setRequests(prev => prev.filter(r => r.requestID !== requestID));
                    setFilteredRequests(prev => prev.filter(r => r.requestID !== requestID));
                    console.log('Request deleted successfully');
                }
            })
            .catch((error) => {
                console.error('Error deleting card:', error);
            });
    };

    const editCard = (request: Request) => {
        setNewRequest(request);
        setOpen(true);
    };

    return (
        <div className="min-h-screen p-0 bg-[#D2DDD8] flex flex-col gap-6 overflow-hidden">
            {/* header */}
            <div className="py-2 mt-0 pt-0">
                <HomePageHeader />
            </div>
            <div className="flex items-center justify-between px-2">
                <div className="flex gap-4 items-center">
                    <div className="relative">
                        <button
                            onClick={() => setFilterOpen(prev => !prev)}
                            className="px-4 py-2 bg-[#1D2D24] text-white rounded-md hover:bg-[#213C2D] transition"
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
                    <DialogPrimitive.Content className="fixed z-50 inset-0 flex items-center justify-center p-4">
                        <RequestForm
                            newRequest={newRequest}
                            handleInputChange={handleInputChange}
                            handleSubmitForm={handleSubmitForm}
                            handleCloseForm={handleCloseForm}
                        />
                        <DialogPrimitive.Close />
                    </DialogPrimitive.Content>
                </DialogPrimitive.Root>
            </div>

            <div className="px-2 text-2xl font-semibold text-black">Request Dashboard</div>

            <div className="m-2 bg-white rounded-md overflow-y-scroll overflow-x-auto">
                {viewMode === 'card' ? (
                    <div className="grid grid-cols-3 gap-4 p-4">
                        {filteredRequests.map((request, index) => (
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
                    <div className="min-w-full overflow-x-auto">
                        <RequestTable
                            requests={filteredRequests}
                            deleteCard={deleteCard}
                            editCard={editCard}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default RequestDashboard;