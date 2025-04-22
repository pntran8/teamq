import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleMap, Circle } from '@react-google-maps/api';
import { useNavigate } from 'react-router-dom';

import {
    patriotPlaceParkingLotCoords,
    chestnutHillParkingLotCoords,
    departmentDestinations,
    departmentEndpoints,
    departmentStartpoints,
    locationParkingLots,
    locations,
    departmentLocations
} from './LocationData.ts';

import { createRotatedOverlayClass } from "./RotatedOverlay";
import { useAdminState } from "./IsAdmin.ts";


type MapNode = {
    name: string;
    lat: number;
    lng: number;
    connections: string[];
    building: string;
    floor: number;
};

const EditMap: React.FC = () => {
    const [RotatedOverlay, setRotatedOverlay] = useState(null);
    const navigate = useNavigate();
    const mapRef = useRef<google.maps.Map | null>(null);
    const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
    const requestTimeoutRef = useRef<number | null>(null);
    const [expandedLocations, setExpandedLocations] = useState<string[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
    const [destination, setDestination] = useState<google.maps.LatLngLiteral | null>(null);
    const [selectedFloor, setSelectedFloor] = useState<string | null>(null);
    const [isToggled, setIsToggled] = useState(false);
    const [readyToSubmit, setReadyToSubmit] = useState<boolean>(false);
    const isAdmin = useAdminState();
    const [nodes, setNodes] = useState<MapNode[]>([]);
    const [selectedNode, setSelectedNode] = useState<MapNode | null>(null);
    const [nodeForm, setNodeForm] = useState<Partial<MapNode> | null>(null);
    const [loadingNodes, setLoadingNodes] = useState(false);

    // Define bounds for the different floor plans
    const boundsP20 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.092543, lng: -71.266610 },
                { lat: 42.093138, lng: -71.265487 }
            );
        }
        return null;
    }, []);

    const boundsP22F3 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.092309, lng: -71.267419 },
                { lat: 42.092912, lng: -71.266224 }
            );
        }
        return null;
    }, []);

    const boundsP22F4 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.092365, lng: -71.267394 },
                { lat: 42.092928, lng: -71.266349 }
            );
        }
        return null;
    }, []);

    const boundsC1 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.325591243466434, lng: -71.15019104709803 },
                { lat: 42.32627613443433, lng: -71.14905509794758 }
            );
        }
        return null;
    }, []);

    // Refs for overlays
    const overlayP20Ref = useRef<any>(null);
    const overlayP22F3Ref = useRef<any>(null);
    const overlayP22F4Ref = useRef<any>(null);
    const overlayC1Ref = useRef<any>(null);

    // References for all overlays
    const floorPlanOverlaysRef = useRef<any[]>([]);

    // Handle map load and initialize RotatedOverlay class
    const handleMapLoad = useCallback((map: google.maps.Map) => {
        const RotatedOverlayClass = createRotatedOverlayClass();
        setRotatedOverlay(() => RotatedOverlayClass);
    }, []);

    // Initialize overlays when RotatedOverlay is available
    useEffect(() => {
        if (!RotatedOverlay || !boundsP20 || !boundsP22F3 || !boundsP22F4 || !boundsC1) return;

        overlayP20Ref.current = new RotatedOverlay(boundsP20, "/20-FLOOR1-TRANSPARENT.png", -18.75);
        overlayP22F3Ref.current = new RotatedOverlay(boundsP22F3, "/22-FLOOR3-BASIC-1-TRANSPARENT.png", -52.95);
        overlayP22F4Ref.current = new RotatedOverlay(boundsP22F4, "/22-FLOOR4-TRANSPARENT.png", -53);
        overlayC1Ref.current = new RotatedOverlay(boundsC1, "/CHESTNUT_HILL_TRANSPARENT.png", -184.5);

        floorPlanOverlaysRef.current = [
            overlayP20Ref.current,
            overlayP22F3Ref.current,
            overlayP22F4Ref.current,
            overlayC1Ref.current,
        ];

        // If map is already loaded and a floor is selected, show the overlay
        if (mapRef.current && selectedFloor) {
            clearFloorPlanOverlays();
            loadFloorPlans(mapRef.current);
        }
    }, [RotatedOverlay, boundsP20, boundsP22F3, boundsP22F4, boundsC1]);

    // Clear floor plan overlays
    const clearFloorPlanOverlays = useCallback(() => {
        console.log("Attempting to clear overlays:", floorPlanOverlaysRef.current);
        floorPlanOverlaysRef.current.forEach(overlay => {
            if (overlay) overlay.setMap(null);
        });
    }, []);

    // Load floor plans
    const loadFloorPlans = useCallback((map: google.maps.Map) => {
        clearFloorPlanOverlays();

        console.log("Loading floor plans for:", selectedLocation, selectedDepartment, "Floor:", selectedFloor);

        if (selectedFloor === "F1" && overlayP20Ref.current) {
            overlayP20Ref.current.setMap(map);
            console.log("Set F1 overlay on map");
        } else if (selectedFloor === "F3" && overlayP22F3Ref.current) {
            overlayP22F3Ref.current.setMap(map);
            console.log("Set F3 overlay on map");
        } else if (selectedFloor === "F4" && overlayP22F4Ref.current) {
            overlayP22F4Ref.current.setMap(map);
            console.log("Set F4 overlay on map");
        } else if (selectedFloor === "C1" && overlayC1Ref.current) {
            overlayC1Ref.current.setMap(map);
            console.log("Set C1 overlay on map");
        }
    }, [selectedLocation, selectedDepartment, selectedFloor, clearFloorPlanOverlays]);

    // Replace the missing renderBFSPath function with a placeholder
    const renderBFSPath = useCallback((map: google.maps.Map) => {
        console.log("BFS path rendering would happen here");
        // Implement your path rendering logic here if needed
    }, [selectedDepartment, selectedLocation]);

    // Update map visualization
    const updateMapVisualization = useCallback(() => {
        if (!mapRef.current) return;

        console.log("Updating map visualization");
        loadFloorPlans(mapRef.current);
        renderBFSPath(mapRef.current);
    }, [loadFloorPlans, renderBFSPath]);

    // Handle floor button click
    const handleFloorClick = useCallback((floor: string) => {
        setIsToggled(!isToggled);
        setNodes([]);

        let floorNum;
        console.log("Floor clicked:", floor);
        if(floor === "F1"){
            floorNum = 1;
        } else if(floor === "F3"){
            floorNum = 3;
        } else if(floor === "F4"){
            floorNum = 4;
        } else if(floor === "C1"){
            floorNum = 1;
        }
        clearFloorPlanOverlays();
        setSelectedFloor(floor);

        if (floor === "C1" && mapRef.current) {
            mapRef.current.setCenter(chestnutHillParkingLotCoords);
            mapRef.current.setZoom(19);
            fetchNodes(floorNum, "CH");
        } else if (mapRef.current) {
            mapRef.current.setCenter(patriotPlaceParkingLotCoords);
            mapRef.current.setZoom(19);
            if(floorNum == 1){
                fetchNodes(floorNum, "20P");
            } else {
                fetchNodes(floorNum, "22P");
            }
        }

        // Apply the overlay when the floor is selected
        if (mapRef.current) {
            loadFloorPlans(mapRef.current);
        }
    }, [isToggled, clearFloorPlanOverlays, loadFloorPlans]);

    // Effect to update floor plan when selectedFloor changes
    useEffect(() => {
        if (!mapRef.current) return;

        clearFloorPlanOverlays();
        loadFloorPlans(mapRef.current);

        console.log(`Floor plan updated for floor: ${selectedFloor}`);
    }, [selectedFloor, clearFloorPlanOverlays, loadFloorPlans]);

    // Handle department selection
    const handleDepartmentSelect = useCallback((departmentName: string, locationName: string) => {
        console.log("Department selected:", departmentName, locationName);
        const deptLower = departmentName.toLowerCase();

        console.log("Department Node:", departmentStartpoints[deptLower]);
        console.log("End Node:", departmentEndpoints[deptLower]);
        console.log("Building:", departmentLocations[deptLower]?.[0]);
        console.log("Floor:", departmentLocations[deptLower]?.[1]);

        const newDe = departmentDestinations[deptLower];
        const selectedCoords = departmentDestinations[selectedDepartment];

        // If the new destination is the same as the one currently selected
        const sameDestinationCoords =
            selectedCoords &&
            newDe &&
            selectedCoords.lat === newDe.lat &&
            selectedCoords.lng === newDe.lng;

        if (!sameDestinationCoords && locationName !== selectedLocation) {
            console.log("Different destination or location selected, clearing previous selections");
            setDestination(null);
            setSelectedDepartment('');
            setSelectedLocation(null);
            setReadyToSubmit(false);
        }

        if (deptLower === selectedDepartment && locationName === selectedLocation) {
            console.log("Same department selected, not clearing.");
            return;
        }

        if (directionsRendererRef.current) {
            directionsRendererRef.current.setMap(null);
        }

        const newDestination = departmentDestinations[deptLower];

        // Update department selection
        const newEndpointCode = departmentEndpoints[deptLower] || '';

        if (newDestination) {
            console.log("New destination:", newDestination);
            setDestination(newDestination);
            setSelectedDepartment(deptLower);
            setSelectedLocation(locationName);

            console.log("Destination set:", newDestination, "Endpoint:", newEndpointCode);
            if (mapRef.current) {
                mapRef.current.setCenter(newDestination);
                mapRef.current.setZoom(19);
            }
            setReadyToSubmit(true);

            // Also select the appropriate floor based on department
            if (departmentLocations[deptLower]) {
                const floorKey = departmentLocations[deptLower][1];
                setSelectedFloor(floorKey);
            }
        } else {
            const location = locations.find(loc => loc.name === locationName);
            if (location) {
                setDestination(location.coords);
                setSelectedDepartment(deptLower);
                setSelectedLocation(locationName);
                console.log("Destination set (location fallback):", location.coords);
                setReadyToSubmit(true);
            }
        }
    }, [selectedDepartment, selectedLocation]);

    // Function to handle form submission from info window
    const handleLocationFormSubmit = useCallback((formData: {
        department: string,
        building: string,
        floor: number,
        position: google.maps.LatLngLiteral
    }) => {
        console.log("New location data:", formData);

        // Here you would typically save this data to your backend or state
        alert(`Added ${formData.department} at ${formData.building}, floor ${formData.floor}`);

        // You could also update your locations data or dispatch an action to your state management
    }, []);

    // Map load handler
    const onLoad = useCallback((map: google.maps.Map) => {
        console.log("Map loaded");
        mapRef.current = map;

        // Initialize the RotatedOverlay class
        handleMapLoad(map);

        // Create info window for the form
        const infoWindow = new google.maps.InfoWindow({
            maxWidth: 320
        });

        /*map.addListener("click", (mapsMouseEvent) => {
            const position = mapsMouseEvent.latLng;
            const lat = position.lat();
            const lng = position.lng();

            // Create form content for the info window
            const formContent = `
    <div class="p-2">
        <h3 class="font-bold mb-2">Add Location THIS IS LINE 328</h3>
        <form id="location-form" class="space-y-2">
            <div>
                <label class="block text-sm mb-1">Department Name:</label>
                <input type="text" id="dept-name" class="w-full border px-2 py-1 rounded bg-blue-100" required>
            </div>
            <div>
                <label class="block text-sm mb-1">Building:</label>
                <select id="building" class="w-full border px-2 py-1 rounded bg-blue-100" required>
                    <option value="">Select a building</option>
                    <option value="patriot20">Patriot Place 20</option>
                    <option value="patriot22">Patriot Place 22</option>
                    <option value="chestnut">Chestnut Hill</option>
                </select>
            </div>
            <div>
                <label class="block text-sm mb-1">Floor:</label>
                <input type="number" id="floor" min="1" max="10" class="w-full border px-2 py-1 rounded bg-blue-100" required>
            </div>
            <div class="flex justify-between items-center mt-3">
                <div class="text-xs text-gray-500">
                    Position: ${lat.toFixed(6)}, ${lng.toFixed(6)}
                </div>
                <button type="submit" class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
                    Save
                </button>
            </div>
        </form>
    </div>
`;


            infoWindow.setContent(formContent);
            infoWindow.setPosition(position);
            infoWindow.open(map);

            // Add event listener for form submission
            // We need to use setTimeout because the DOM elements aren't immediately available
            setTimeout(() => {
                const form = document.getElementById('location-form');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const deptName = (document.getElementById('dept-name') as HTMLInputElement).value;
                        const building = (document.getElementById('building') as HTMLSelectElement).value;
                        const floor = (document.getElementById('floor') as HTMLInputElement).value;

                        const formData = {
                            department: deptName,
                            building: building,
                            floor: parseInt(floor),
                            position: { lat, lng }
                        };

                        handleLocationFormSubmit(formData);
                        infoWindow.close();
                    });
                }
            }, 300);
        });*/

        if (destination) {
            map.setCenter(destination);
            map.setZoom(17);
        } else {
            // Default center if no destination is set
            map.setCenter(patriotPlaceParkingLotCoords);
            map.setZoom(16);
        }
    }, [destination, handleMapLoad, handleLocationFormSubmit]);

    // Clean up on unmount
    const onUnmount = useCallback(() => {
        console.log("Map unmounted");
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }

        if (directionsRendererRef.current) {
            directionsRendererRef.current.setMap(null);
            directionsRendererRef.current = null;
        }

        clearFloorPlanOverlays();
        mapRef.current = null;
    }, [clearFloorPlanOverlays]);

    const fetchNodes = useCallback(async (floor: number, building: string) => {
        setLoadingNodes(true);
        console.log("floor: ", floor);
        console.log("building: ", building);
        try {
            const res = await fetch(`http://localhost:3001/api/nodes?floor=${floor}&building=${building}`);
            const data = await res.json();
            setNodes(data);
        } catch (e) {
            console.error('Failed to fetch nodes', e);
        } finally {
            setLoadingNodes(false);
        }
    }, []);


    /*useEffect(() => {
        fetchNodes();
    }, [fetchNodes]);*/

    const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (!isAdmin || !e.latLng) return;
        setNodeForm({
            name: '',
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
            connections: [],
            building: '',
            floor: 1,
        });
        setSelectedNode(null);
    }, [isAdmin]);

    const handleNodeClick = useCallback((node: MapNode) => {
        if (!nodes.find(n => n.name === node.name)) return;
        setSelectedNode(node);
        setNodeForm(null);
    }, [nodes]);

    const handleNodeFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nodeForm) return;
        try {
            if (selectedNode) {
                await fetch(`/api/nodes/${selectedNode.name}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nodeForm),
                });
            } else {
                await fetch('/api/nodes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nodeForm),
                });
            }
            setNodeForm(null);
            setSelectedNode(null);
            //fetchNodes();
        } catch (e) {
            console.error('Failed to submit node', e);
        }
    };

    const handleNodeDelete = async () => {
        if (!selectedNode) return;
        if (!window.confirm(`Delete node ${selectedNode.name}?`)) return;
        try {
            await fetch(`/api/nodes/${selectedNode.name}`, { method: 'DELETE' });
            setSelectedNode(null);
            setNodes(prevNodes => prevNodes.filter(n => n.name !== selectedNode.name));
            //fetchNodes();
        } catch (e) {
            console.error('Failed to delete node', e);
        }
    };

    useEffect(() => {
        if (selectedNode && !nodes.find(n => n.name === selectedNode.name)) {
            setSelectedNode(null);
        }
    }, [nodes, selectedNode]);

    return (
        <div className="w-full h-full absolute inset-0">
            <GoogleMap
                onLoad={onLoad}
                onUnmount={onUnmount}
                mapContainerStyle={{ width: '100%', height: '100%' }}
                options={{
                    mapTypeId: 'roadmap',
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                    draggable: true,
                    gestureHandling: 'cooperative',
                    styles: [
                        {
                            featureType: "all",
                            elementType: "labels",
                            stylers: [{ visibility: "off" }]
                        }
                    ]
                }}
                onClick={handleMapClick}
            >
                {nodes.map((node) => (
                    <Circle
                        key={node.name}
                        center={{ lat: node.lat, lng: node.lng }}
                        radius={2.5}
                        options={{
                            strokeColor: selectedNode?.name === node.name ? '#FF0000' : '#0000FF',
                            strokeWeight: 2,
                            fillColor: selectedNode?.name === node.name ? '#FFAAAA' : '#AAAAFF',
                            fillOpacity: 0.7,
                            clickable: true,
                        }}
                        onClick={() => handleNodeClick(node)}
                    />
                ))}

                {selectedNode && (
                    <div className="absolute left-1/2 top-8 z-30 bg-white border rounded shadow p-4" style={{ transform: 'translateX(-50%)' }}>
                        <h3 className="font-bold">Node: {selectedNode.name}</h3>
                        <div>Lat: {selectedNode.lat}</div>
                        <div>Lng: {selectedNode.lng}</div>
                        <div>Building: {selectedNode.building}</div>
                        <div>Floor: {selectedNode.floor}</div>
                        <div>Connections: {selectedNode.connections.join(', ')}</div>
                        {isAdmin && (
                            <div className="mt-2 flex gap-2">
                                <button className="bg-blue-500 text-white px-2 py-1 rounded" onClick={() => setNodeForm(selectedNode)}>Edit</button>
                                <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={handleNodeDelete}>Delete</button>
                                <button className="bg-gray-300 px-2 py-1 rounded" onClick={() => setSelectedNode(null)}>Close</button>
                            </div>
                        )}
                    </div>
                )}

                {nodeForm && (
                    <div className="absolute left-1/2 top-8 z-30 bg-white border rounded shadow p-4" style={{ transform: 'translateX(-50%)' }}>
                        <form onSubmit={handleNodeFormSubmit} className="flex flex-col gap-2">
                            <label>
                                Name:
                                <input type="text" value={nodeForm.name || ''} onChange={e => setNodeForm(f => ({ ...f, name: e.target.value }))} required disabled={!!selectedNode} className="border px-2 py-1 rounded" />
                            </label>
                            <label>
                                Lat:
                                <input type="number" value={nodeForm.lat || 0} onChange={e => setNodeForm(f => ({ ...f, lat: parseFloat(e.target.value) }))} required className="border px-2 py-1 rounded" />
                            </label>
                            <label>
                                Lng:
                                <input type="number" value={nodeForm.lng || 0} onChange={e => setNodeForm(f => ({ ...f, lng: parseFloat(e.target.value) }))} required className="border px-2 py-1 rounded" />
                            </label>
                            <label>
                                Building:
                                <input type="text" value={nodeForm.building || ''} onChange={e => setNodeForm(f => ({ ...f, building: e.target.value }))} required className="border px-2 py-1 rounded" />
                            </label>
                            <label>
                                Floor:
                                <input type="number" value={nodeForm.floor || 1} onChange={e => setNodeForm(f => ({ ...f, floor: parseInt(e.target.value) }))} required className="border px-2 py-1 rounded" />
                            </label>
                            <label>
                                Connections (comma separated names):
                                <input type="text" value={nodeForm.connections?.join(',') || ''} onChange={e => setNodeForm(f => ({ ...f, connections: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} className="border px-2 py-1 rounded" />
                            </label>
                            <div className="flex gap-2 mt-2">
                                <button type="submit" className="bg-green-500 text-white px-2 py-1 rounded">{selectedNode ? 'Update' : 'Add'}</button>
                                <button type="button" className="bg-gray-300 px-2 py-1 rounded" onClick={() => { setNodeForm(null); setSelectedNode(null); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="absolute top-0 left-0 h-full z-20 flex items-start">
                    <div className="w-64 max-h-full overflow-y-auto bg-white/95 backdrop-blur-md shadow-lg flex flex-col items-center p-4 gap-4 pointer-events-auto">
                        <div className="w-full mt-2 space-y-1 border-t pt-2">
                            <p className="text-sm font-medium text-gray-600 px-2">22 Patriot Pl Floors:</p>
                            <div className="flex justify-around gap-1">
                                <button
                                    onClick={() => handleFloorClick("F1")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F1' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Floor 1
                                </button>
                                <button
                                    onClick={() => handleFloorClick("F3")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F3' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Floor 3
                                </button>
                                <button
                                    onClick={() => handleFloorClick("F4")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F4' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Floor 4
                                </button>
                            </div>
                        </div>
                        <div className="w-full mt-2 space-y-1 border-t pt-2">
                            <p className="text-sm font-medium text-gray-600 px-2">Chestnut Hill Floors:</p>
                            <div className="flex justify-around gap-1">
                                <button
                                    onClick={() => handleFloorClick("C1")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'C1' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Floor 1
                                </button>
                            </div>
                        </div>

                        {/*<div className="w-full mt-4 space-y-2">
                            {locations.map(location => (
                                <div key={location.name}>
                                    <button
                                        onClick={() => {
                                            setExpandedLocations(prev =>
                                                prev.includes(location.name)
                                                    ? prev.filter(l => l !== location.name)
                                                    : [...prev, location.name]
                                            );
                                        }}
                                        className={`w-full text-left flex justify-between items-center px-2 py-1 hover:bg-gray-200 rounded-md font-medium ${
                                            selectedLocation === location.name ? 'bg-gray-200' : ''
                                        }`}
                                    >
                                        {location.name}
                                        <span>{expandedLocations.includes(location.name) ? '▼' : '›'}</span>
                                    </button>

                                    {expandedLocations.includes(location.name) && (
                                        <div className="pl-4 mt-1 space-y-1">
                                            {location.departments.map(dept => (
                                                <button
                                                    key={dept}
                                                    onClick={() => handleDepartmentSelect(dept, location.name)}
                                                    className={`w-full text-left text-sm px-2 py-1 rounded ${
                                                        selectedDepartment === dept.toLowerCase() && selectedLocation === location.name
                                                            ? 'bg-red-100'
                                                            : 'hover:bg-blue-50'
                                                    }`}
                                                >
                                                    {dept}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>*/}
                    </div>
                </div>

                <div className="absolute top-0 right-0 h-full z-20 flex items-start p-2">
                    <button
                        onClick={() => navigate('/directory')}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                    >
                        Go to Main Map
                    </button>
                </div>
            </GoogleMap>
        </div>
    );
};

export default EditMap;