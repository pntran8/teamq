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
    departmentLocations,
    faulknerEntranceCoords
} from './LocationData.ts';

import { createRotatedOverlayClass } from "./RotatedOverlay";
import { useAdminState } from "./IsAdmin.ts";
import HomePageHeader from "./contact_us_heading.tsx";
import HandMotion from "./HandMotion.tsx";
import {Video} from "lucide-react";
import {useSpeech} from "./SpeechContext";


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
    const { transcript } = useSpeech();
    const [isVideoOpen, setIsVideoOpen] = useState(false);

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

    const boundsF1 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.30100054541764, lng: -71.1293784033095 }, //south, west => west inc = more left
                { lat: 42.30202831277502, lng: -71.12717088873736 } //north, east => east inc = more left
            );
        }
        return null;
    }, []);

    const boundsB1 = useMemo(() => {
        if (window.google) {
            return new window.google.maps.LatLngBounds(
                { lat: 42.30151760769517, lng: -71.12735996210506 }, //south, west => west inc = more left
                { lat: 42.30195917126756,lng: -71.12663934239223 } //north, east => east inc = more left
            );
        }
        return null;
    }, []);

    // Refs for overlays
    const overlayP20Ref = useRef<any>(null);
    const overlayP22F3Ref = useRef<any>(null);
    const overlayP22F4Ref = useRef<any>(null);
    const overlayC1Ref = useRef<any>(null);
    const overlayFK1Ref = useRef<any>(null);
    const overlayBL1Ref = useRef<any>(null);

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

        overlayP20Ref.current = new RotatedOverlay(boundsP20, "/20-PatriotsPlace-Floor1.png", -18.75);
        overlayP22F3Ref.current = new RotatedOverlay(boundsP22F3, "/22-Patriot-Placed-Floor3.png", -52.95);
        overlayP22F4Ref.current = new RotatedOverlay(boundsP22F4, "/22-Patriot-Place-Floor4.png", -53);
        overlayC1Ref.current = new RotatedOverlay(boundsC1, "/Chestnut-Revised.png", -184.5);
        overlayFK1Ref.current = new RotatedOverlay(boundsF1, "/Revised_Faulkner_Parking_Lots.png", -235.5);
        overlayBL1Ref.current = new RotatedOverlay(boundsB1, "/BelkinLab.png", -235.5);
        /*overlayP20Ref.current = new RotatedOverlay(boundsP20, "/20-FLOOR1-TRANSPARENT.png", -18.75);
        overlayP22F3Ref.current = new RotatedOverlay(boundsP22F3, "/22-FLOOR3-BASIC-1-TRANSPARENT.png", -52.95);
        overlayP22F4Ref.current = new RotatedOverlay(boundsP22F4, "/22-FLOOR4-TRANSPARENT.png", -53);
        overlayC1Ref.current = new RotatedOverlay(boundsC1, "/CHESTNUT_HILL_TRANSPARENT.png", -184.5);*/

        floorPlanOverlaysRef.current = [
            overlayP20Ref.current,
            overlayP22F3Ref.current,
            overlayP22F4Ref.current,
            overlayC1Ref.current,
            overlayFK1Ref.current,
            overlayBL1Ref.current,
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
        setNodes([]);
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
        } else if (selectedFloor === "FK1" && overlayFK1Ref.current) {
            overlayFK1Ref.current.setMap(map);
            console.log("Set FK1 overlay on map");
        } else if (selectedFloor === "BL1" && overlayBL1Ref.current) {
            overlayBL1Ref.current.setMap(map);
            console.log("Set BL1 overlay on map");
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
        if (selectedFloor === floor) return;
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
        } else if(floor === "FK1") {
            floorNum = 1;
        } else if(floor === "BL1") {
            floorNum = 1;
        }

        clearFloorPlanOverlays();
        console.log("nodes before trying to clear nodes is: ", nodes);
        setNodes([]);
        setSelectedFloor(floor);

        if (floor === "C1" && mapRef.current) {
            mapRef.current.setCenter(chestnutHillParkingLotCoords);
            mapRef.current.setZoom(19);
            fetchNodes(floorNum, "CH");
        } else if (floor === "FK1" && mapRef.current) {
            mapRef.current.setCenter(faulknerEntranceCoords);
            mapRef.current.setZoom(19);
            fetchNodes(floorNum, "FK");
        } else if (floor === "BL1" && mapRef.current) {
            mapRef.current.setCenter(faulknerEntranceCoords);
            mapRef.current.setZoom(19);
            fetchNodes(floorNum, "BL");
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
    }, [isToggled, clearFloorPlanOverlays, loadFloorPlans, setNodes]);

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

    const pathPolylineRef = useRef<google.maps.Polyline[]>([]);
    const clearPathPolyline = useCallback(() => {
        pathPolylineRef.current.forEach(polyline => {
            polyline.setMap(null);
        });
        pathPolylineRef.current = [];
    }, []);

    const fetchNodes = useCallback(async (floor: number, building: string) => {
        setLoadingNodes(true);
        clearPathPolyline();
        setNodes([]);
        console.log("nodes after clearing it in fetchnode: ", nodes);
        console.log("floor: ", floor);
        console.log("building: ", building);
        try {
            const res = await fetch(`http://localhost:3001/api/nodes?floor=${floor}&building=${building}`, {
                method: 'GET',
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
            });
            const data = await res.json();
            //console.log("data is: ", data);
            const newMapNodes: MapNode[] = data.map(p => ({
                name: p.name,
                lat: p.lat,
                lng: p.lng,
                connections: p.connections,
                building: p.building,
                floor: p.floor,
            }));

            //console.log("new map nodes are: ", newMapNodes);
            setNodes(newMapNodes);

            // for each node in the new map nodes, draw the connections
            // code taken from directing map...
            newMapNodes.forEach(node => {
                node.connections.forEach(connectionName => {
                    const connectedNode = newMapNodes.find(n => n.name === connectionName);
                    if (connectedNode) {
                        const coords = [
                            { lat: node.lat, lng: node.lng },
                            { lat: connectedNode.lat, lng: connectedNode.lng }
                        ];

                        const connectionLine = new google.maps.Polyline({
                            path: coords,
                            geodesic: true,
                            strokeColor: "#ff0000",
                            strokeOpacity: 0.7,
                            strokeWeight: 4,
                            zIndex: 0
                        });
                        pathPolylineRef.current.push(connectionLine);
                        connectionLine.setMap(mapRef.current);
                    }
                });
            });

        } catch (e) {
            console.error('Failed to fetch nodes', e);
        } finally {
            setLoadingNodes(false);
        }
    }, []);

    useEffect(() => {
        console.log("Nodes changed:", nodes);
    }, [nodes]);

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
            let res;
            if (selectedNode) {
                res = await fetch(`/api/nodes/${selectedNode.name}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nodeForm),
                });
            } else {
                res = await fetch('/api/nodes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nodeForm),
                });
            }
            const updatedNode = await res.json();
            console.log("updated node is: ", updatedNode);

            await fetchNodes(updatedNode.floor, updatedNode.building);
            //setNodes((prev) => [...prev, updatedNode]);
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

        const nodeNameToDelete = selectedNode.name;

        try {
            const res = await fetch(`/api/nodes/${nodeNameToDelete}`, { method: 'DELETE' });
            const updatedNode = await res.json();
            console.log("deleted node info: ", updatedNode);

            setNodes(prevNodes => prevNodes.filter(n => n.name !== nodeNameToDelete));

            await fetchNodes(selectedNode.floor, selectedNode.building);
            setSelectedNode(null);
        } catch (e) {
            console.error('Failed to delete node', e);
        }
    };

    useEffect(() => {
        if (selectedNode && !nodes.find(n => n.name === selectedNode.name)) {
            setSelectedNode(null);
        }
    }, [nodes, selectedNode]);

    const circleRefs = useRef<google.maps.Circle[]>([]);

    // Clean up old circles whenever nodes change
    useEffect(() => {
        circleRefs.current.forEach(circle => {
            circle.setMap(null); // Remove from map
        });
        circleRefs.current = []; // Clear the refs
    }, [nodes]);

    const [activeDep, setActiveDep] = useState<string | null>(null);

    const handleVoiceCommand = (transcript: string) => {
        const normalized = transcript.toLowerCase().trim();

        if (normalized.includes("patriot")) {
            setActiveDep("patriot");
        }
        if (normalized.includes("chestnut") || (normalized.includes("just") && normalized.includes("not"))) {
            setActiveDep("chestnut");
        }
        if (normalized.includes("faulkner") || normalized.includes("falconer")) {
            setActiveDep("faulkner")
        }
        if (normalized.includes("belkin")) {
            setActiveDep("belkin");
        }

        if (activeDep) {
            if (activeDep === "patriot") {
                if (normalized.includes("one") || normalized.includes("1")) {
                    setSelectedFloor("F1");
                    handleFloorClick("F1");
                } else if (normalized.includes("three") || normalized.includes("3")) {
                    setSelectedFloor("F3");
                    handleFloorClick("F3");
                } else if (normalized.includes("four") || normalized.includes("4")) {
                    setSelectedFloor("F4");
                    handleFloorClick("F4");
                }
            }
            if (activeDep === "chestnut") {
                setSelectedFloor("C1");
                handleFloorClick("C1");
            }
            if (activeDep === "faulkner") {
                setSelectedFloor("FK1");
                handleFloorClick("FK1");
            }
            if (activeDep === "belkin") {
                    setSelectedFloor("BL1");
                    handleFloorClick("BL1");
            }
        }
    };

    let timeout;
    useEffect(() => {
        if (!transcript) return;

        clearTimeout(timeout);
        timeout = setTimeout(() => {
            const normalized = transcript.toLowerCase().trim();
            if (normalized.includes("chestnut") || normalized.includes("belkin") || normalized.includes("faulkner") || normalized.includes("patriot") || normalized.includes("falconer") || (normalized.includes("just") && normalized.includes("not"))) {
                handleVoiceCommand(transcript);
            }

            if (normalized.includes("open") && normalized.includes("video")) {
                setIsVideoOpen(true);
            } else if (normalized.includes("close") && normalized.includes("video")) {
                setIsVideoOpen(false);
            }
        }, 500);
    }, [transcript, handleVoiceCommand]);

    return (
        <div className="w-full h-screen absolute inset-0 overflow-hidden">
            <HomePageHeader />
            <GoogleMap
                onLoad={onLoad}
                onUnmount={onUnmount}
                mapContainerStyle={{ width: '100%', height: '90%' }}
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
                <div className="z-20 fixed bottom-6 right-6">
                    <button
                        className="bg-white rounded-full p-3 shadow-lg hover:bg-gray-100 transition"
                        onClick={() => setIsVideoOpen(!isVideoOpen)}
                    >
                        <Video className="w-6 h-6 text-gray-700" />
                    </button>

                    {isVideoOpen && (
                        <div className="fixed bottom-20 right-6 w-[360px] max-h-[500px] bg-white rounded-xl shadow-2xl overflow-hidden z-50">
                            <div className="relative">
                                <HandMotion mapRef={mapRef} />
                            </div>
                        </div>
                    )}
                </div>

                {/* backdrop blur overlay for nodeForm */}
                {nodeForm && (
                    <div className="absolute inset-0 z-10 backdrop-blur-sm bg-white/30 pointer-events-none" />
                )}
                {nodes.map((node) => (
                    <Circle
                        key={node.name}
                        center={{ lat: node.lat, lng: node.lng }}
                        radius={0.5}
                        options={{
                            strokeColor: selectedNode?.name === node.name ? '#FF0000' : '#0000FF',
                            strokeWeight: 2,
                            fillColor: selectedNode?.name === node.name ? '#FFAAAA' : '#AAAAFF',
                            fillOpacity: 1,
                            clickable: true,
                            zIndex: 1
                        }}
                        onClick={() => handleNodeClick(node)}
                        onLoad={(circle: google.maps.Circle) => {
                            circleRefs.current.push(circle);
                        }}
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
                        <div className="mt-2 flex gap-2">
                            <button className="bg-blue-500 text-white px-2 py-1 rounded" onClick={() => setNodeForm(selectedNode)}>Edit</button>
                            <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={handleNodeDelete}>Delete</button>
                            <button className="bg-gray-300 px-2 py-1 rounded" onClick={() => setSelectedNode(null)}>Close</button>
                        </div>
                    </div>
                )}

                {nodeForm && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 bg-[#d0e0e4] rounded-lg shadow-lg p-6 w-[45%] max-w-xl max-h-[90vh] overflow-y-auto">
                        <form onSubmit={handleNodeFormSubmit} className="flex flex-col gap-4">
                            <label className="flex flex-col gap-1">
                                Name:
                                <input
                                    type="text"
                                    value={nodeForm.name || ''}
                                    onChange={e => setNodeForm(f => ({ ...f, name: e.target.value }))}
                                    required
                                    disabled={!!selectedNode}
                                    className="border border-black rounded-md px-3 py-2 bg-white"
                                />
                            </label>
                            {/* lat & lng grouped next to each other */}
                            <div className="flex gap-4">
                                <label className="flex flex-col gap-1 w-1/2">
                                    Lat:
                                    <input
                                        type="number"
                                        value={nodeForm.lat || 0}
                                        onChange={e => setNodeForm(f => ({ ...f, lat: parseFloat(e.target.value) }))}
                                        required
                                        className="border border-black rounded-md px-3 py-2 bg-white"
                                    />
                                </label>
                                <label className="flex flex-col gap-1 w-1/2">
                                    Lng:
                                    <input
                                        type="number"
                                        value={nodeForm.lng || 0}
                                        onChange={e => setNodeForm(f => ({ ...f, lng: parseFloat(e.target.value) }))}
                                        required
                                        className="border border-black rounded-md px-3 py-2 bg-white"
                                    />
                                </label>
                            </div>
                            {/* building & floor grouped side-by-side */}
                            <div className="flex gap-4">
                                <label className="flex flex-col gap-1 w-1/2">
                                    Building:
                                    <select
                                        value={nodeForm.building || ''}
                                        onChange={(e) => {
                                            const building = e.target.value;
                                            console.log("building select is: ", building);
                                            let floorOptions: number[] = [];
                                            if (building === '20P') floorOptions = [1];
                                            else if (building === '22P') floorOptions = [3, 4];
                                            else if (building === 'CH') floorOptions = [1];
                                            else if (building === 'FK') floorOptions = [1];
                                            else if (building === 'BL') floorOptions = [1];
                                            setNodeForm((f) => ({
                                                ...f,
                                                building,
                                                floor: floorOptions[0] || 1,
                                            }));
                                        }}
                                        required
                                        className="border border-black rounded-md px-3 py-2 bg-white"
                                    >
                                        <option value="">Select a building</option>
                                        <option value="20P">20P</option>
                                        <option value="22P">22P</option>
                                        <option value="CH">CH</option>
                                        <option value="FK">FK</option>
                                        <option value="BL">BL</option>
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1 w-1/2">
                                    Floor:
                                    <select
                                        value={nodeForm.floor || ''}
                                        onChange={(e) =>
                                            setNodeForm((f) => ({ ...f, floor: parseInt(e.target.value) }))
                                        }
                                        required
                                        className="border border-black rounded-md px-3 py-2 bg-white"
                                    >
                                        {nodeForm.building === '20P' && <option value={1}>1</option>}
                                        {nodeForm.building === '22P' && (
                                            <>
                                                <option value={3}>3</option>
                                                <option value={4}>4</option>
                                            </>
                                        )}
                                        {nodeForm.building === 'CH' && <option value={1}>1</option>}
                                        {nodeForm.building === 'FK' && <option value={1}>1</option>}
                                        {nodeForm.building === 'BL' && <option value={1}>1</option>}
                                    </select>
                                </label>
                            </div>
                            <label className="flex flex-col gap-1">
                                Connections (comma separated names):
                                <input
                                    type="text"
                                    value={nodeForm.connections?.join(',') || ''}
                                    onChange={e => setNodeForm(f => ({ ...f, connections: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                                    className="border border-black rounded-md px-3 py-2 bg-white"
                                />
                            </label>
                            <div className="flex gap-2 mt-2">
                                <button
                                    type="submit"
                                    className="bg-[#1e2d24] text-white px-4 py-2 rounded-md hover:bg-[#2f3e35]"
                                >
                                    {selectedNode ? 'Update' : 'Add'}
                                </button>
                                <button
                                    type="button"
                                    className="bg-[#de8787] text-white px-4 py-2 rounded-md hover:bg-[#cc7a7a]"
                                    onClick={() => { setNodeForm(null); setSelectedNode(null); }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="absolute top-0 left-0 z-20 flex items-start">
                    <div className="w-64 max-h-full overflow-y-auto bg-white/95 backdrop-blur-md shadow-lg flex flex-col items-center p-4 gap-4 pointer-events-auto">
                        <div className="w-full mt-2 space-y-1 border-t pt-2">
                            <p className="text-sm font-medium text-gray-600 px-2">Patriot Place Floors:</p>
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
                        <div className="w-full mt-2 space-y-1 border-t pt-2">
                            <p className="text-sm font-medium text-gray-600 px-2">Faulkner:</p>
                            <div className="flex justify-around gap-1">
                                <button
                                    onClick={() => handleFloorClick("FK1")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'FK1' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Faulkner Main
                                </button>
                                <button
                                    onClick={() => handleFloorClick("BL1")}
                                    className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'BL1' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    Belkin Labs
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute top-0 right-0 z-20 flex items-start p-2">
                    <button
                        onClick={() => navigate('/directory')}
                        className="bg-[#E1C16E] text-white px-4 py-2 rounded hover:bg-[#E1C787] transition"
                    >
                        Go to Main Map
                    </button>
                </div>
            </GoogleMap>
        </div>
    );
};

export default EditMap;