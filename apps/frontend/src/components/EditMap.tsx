import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleMap, Circle, GroundOverlay } from '@react-google-maps/api';
import { useNavigate } from 'react-router-dom';
import { Move, Minus, Loader2 } from 'lucide-react';

import {
    patriotPlaceParkingLotCoords,
    chestnutHillParkingLotCoords,
    mainCampEntranceCoords,
    mainCampParkingLotCoords,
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

type EditMode = 'none' | 'drag' | 'connect';

function SidebarGroup({ label, expanded, onToggle, children }: { label: string, expanded: boolean, onToggle: () => void, children: React.ReactNode }) {
  return (
    <div className="w-full">
      <button
        className="w-full flex justify-between items-center px-2 py-2 rounded font-semibold text-left hover:bg-[#D0E2E6] transition-colors"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={`group-${label}`}
        type="button"
        style={{ background: 'none', border: 'none', boxShadow: 'none' }}
      >
        <span>{label}</span>
        <span className="ml-2">{expanded ? '▼' : '›'}</span>
      </button>
      {expanded && (
        <div id={`group-${label}`} className="pl-2 pt-1 flex flex-col gap-2">
          {children}
        </div>
      )}
    </div>
  );
}

const EditMap: React.FC = () => {
    const [RotatedOverlay, setRotatedOverlay] = useState<any>(null);
    const navigate = useNavigate();
    const mapRef = useRef<google.maps.Map | null>(null);
    const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
    const requestTimeoutRef = useRef<number | null>(null);
    const [selectedFloor, setSelectedFloor] = useState<string | null>(null);
    const isAdmin = useAdminState();
    const [nodes, setNodes] = useState<MapNode[]>([]);
    const [selectedNode, setSelectedNode] = useState<MapNode | null>(null);
    const [nodeForm, setNodeForm] = useState<Partial<MapNode> | null>(null);
    const [loadingNodes, setLoadingNodes] = useState(false);
    const { transcript } = useSpeech();
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [editMode, setEditMode] = useState<EditMode>('none');
    const [connectingNode, setConnectingNode] = useState<MapNode | null>(null);
    const pathPolylineRef = useRef<google.maps.Polyline[]>([]);
    const circleRefs = useRef<google.maps.Circle[]>([]);
    const [selectedConnection, setSelectedConnection] = useState<{ from: MapNode, to: MapNode } | null>(null);
    const [editingEnd, setEditingEnd] = useState<'from' | 'to' | null>(null);
    const [editFromName, setEditFromName] = useState<string | null>(null);
    const [editToName, setEditToName] = useState<string | null>(null);
    const [editError, setEditError] = useState<string | null>(null);
    const [sidebarGroups, setSidebarGroups] = useState({
      '20 Patriot': false,
      '22 Patriot': false,
      'Chestnut Hill': false,
      'Faulkner': false,
      'Belkin Lab': false,
      'Main Campus': false
    });
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    /**
     * Updates a node on the backend.
     * @param nodeData The node to update.
     * @returns The updated node or null on error.
     */
    const updateNodeOnBackend = useCallback(async (nodeData: MapNode) => {
        if (!nodeData || !nodeData.name) { console.error("updateNodeOnBackend: Missing data"); return null; }
        console.log(`Updating node ${nodeData.name} on backend.`);
        try {
            const res = await fetch(`/api/nodes/${nodeData.name}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nodeData) });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            const updatedNode = await res.json();
            console.log("Node updated successfully.");
            return updatedNode;
        } catch (e) {
            console.error(`Failed to update node ${nodeData.name}`, e); alert(`Error updating node ${nodeData.name}.`); return null;
        }
    }, []);

    /**
     * Fetches nodes for a given floor and building.
     * @param floor The floor number.
     * @param building The building code.
     */
    const clearPathPolyline = useCallback(() => {
        pathPolylineRef.current.forEach(polyline => polyline.setMap(null));
        pathPolylineRef.current = [];
    }, []);

    const fetchNodes = useCallback(async (floor: number | undefined, building: string | undefined) => {
        if (floor === undefined || !building) {
             console.warn("fetchNodes called without valid floor or building", { floor, building });
             setNodes([]); clearPathPolyline(); setLoadingNodes(false); return;
        }
        setLoadingNodes(true);
        clearPathPolyline();
        setNodes([]);
        console.log("Fetching nodes for floor:", floor, "building:", building);
        try {
            const res = await fetch(`http://localhost:3001/api/nodes?floor=${floor}&building=${building}`, { headers: { Accept: "application/json", "Content-Type": "application/json" } });
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            const data = await res.json();
            console.log("Fetched node data:", data.length);
            const newMapNodes: MapNode[] = data.map((p: any) => ({ name: p.name, lat: p.lat, lng: p.lng, connections: p.connections || [], building: p.building, floor: p.floor }));
            setNodes(newMapNodes);
        } catch (e) {
            console.error('Failed to fetch nodes', e); alert("Failed to load map nodes.");
            setNodes([]);
        } finally {
            setLoadingNodes(false);
        }
    }, [clearPathPolyline]);

    const undoStack = useRef<MapNode[][]>([]);
    const redoStack = useRef<MapNode[][]>([]);

    /**
     * Pushes a deep copy of the current nodes state to the undo stack and clears redo stack.
     */
    const pushUndoState = useCallback(() => {
        undoStack.current.push(JSON.parse(JSON.stringify(nodes)));
        redoStack.current = [];
    }, [nodes]);

    /**
     * Pushes a deep copy of the current nodes state to the redo stack.
     */
    const pushRedoState = useCallback(() => {
        redoStack.current.push(JSON.parse(JSON.stringify(nodes)));
    }, [nodes]);

    /**
     * Restores the previous nodes state from the undo stack and syncs to backend.
     * @async
     * @returns {Promise<void>}
     */
    const handleUndo = useCallback(async () => {
        if (undoStack.current.length === 0) return;
        pushRedoState();
        const prevNodes = undoStack.current.pop();
        if (!prevNodes) return;
        setNodes(prevNodes);
        await Promise.all(prevNodes.map(n => updateNodeOnBackend(n)));
        if (prevNodes.length > 0) fetchNodes(prevNodes[0].floor, prevNodes[0].building);
    }, [updateNodeOnBackend, fetchNodes, pushRedoState]);

    /**
     * Restores the next nodes state from the redo stack and syncs to backend.
     * @async
     * @returns {Promise<void>}
     */
    const handleRedo = useCallback(async () => {
        if (redoStack.current.length === 0) return;
        undoStack.current.push(JSON.parse(JSON.stringify(nodes)));
        const nextNodes = redoStack.current.pop();
        if (!nextNodes) return;
        setNodes(nextNodes);
        await Promise.all(nextNodes.map(n => updateNodeOnBackend(n)));
        if (nextNodes.length > 0) fetchNodes(nextNodes[0].floor, nextNodes[0].building);
    }, [updateNodeOnBackend, fetchNodes, nodes]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                handleUndo();
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
                e.preventDefault();
                handleRedo();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleUndo, handleRedo]);

    // Define bounds for the different floor plans
    const boundsP20 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.09217933408322, lng: -71.26742582687753 }, { lat: 42.09309861950525, lng: -71.26546773508177 }); return null;
    }, []);
    const boundsP22F1 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.09214300888186, lng: -71.26748324982132 }, { lat: 42.09314538922885, lng: -71.26632540998219 }); return null;
    }, []);
    const boundsP22F3 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.09221457819484, lng: -71.26746288493532 }, { lat: 42.09307492721580, lng: -71.26648265374571 }); return null;
    }, []);
    const boundsP22F4 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.09221457819484, lng: -71.26746288493532 }, { lat: 42.09307492721580, lng: -71.26648265374571 }); return null;
    }, []);
    const boundsC1 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.32562946950591, lng: -71.15021988935038 }, { lat: 42.32630200929424, lng: -71.14908894557641 }); return null;
    }, []);
    const boundsF1 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.30100054541764, lng: -71.1293784033095 }, { lat: 42.30202831277502, lng: -71.12717088873736 }); return null;
    }, []);
    const boundsB1 = useMemo(() => {
        if (window.google) return new window.google.maps.LatLngBounds({ lat: 42.30151760769517, lng: -71.12735996210506 }, { lat: 42.30195917126756, lng: -71.12663934239223 }); return null;
    }, []);

    // TODO: change format to match
    const boundsBM1 = new window.google.maps.LatLngBounds(
        //          + east and - west by 0.00000002
        { lat: 42.333987709303563, lng: -71.10994420785096 }, //south, west => west inc = more left
        { lat: 42.336875291367275, lng: -71.10404116977173  } //north, east => east inc = more left
    );

    // Store overlay instances keyed by floor ID
    const floorPlanOverlaysRef = useRef<Record<string, any>>({});

    const handleMapLoad = useCallback((map: google.maps.Map) => {
        const RotatedOverlayClass = createRotatedOverlayClass();
        if (RotatedOverlayClass) setRotatedOverlay(() => RotatedOverlayClass);
        else console.error("Failed to create RotatedOverlay class.");
    }, []);

    const clearFloorPlanOverlays = useCallback(() => {
        console.log("Clearing all floor plan overlays.");
        Object.keys(floorPlanOverlaysRef.current).forEach(key => {
             const overlay = floorPlanOverlaysRef.current[key];
             if (overlay?.setMap) overlay.setMap(null);
        });
    }, []);

    const loadFloorPlans = useCallback((map: google.maps.Map | null) => {
        if (!map) return;
        console.log("Updating overlays for floor:", selectedFloor);
        clearFloorPlanOverlays();
        const overlayToShow = selectedFloor ? floorPlanOverlaysRef.current[selectedFloor] : null;
        if (overlayToShow?.setMap) {
            console.log(`Showing overlay ${selectedFloor}.`);
            overlayToShow.setMap(map);
        } else if (selectedFloor) {
            console.warn(`Overlay for ${selectedFloor} not found or not ready.`);
        }
    }, [selectedFloor, clearFloorPlanOverlays]);

    const handleFloorClick = useCallback((floor: string) => {
        if (selectedFloor === floor || loadingNodes) return;
        let floorNum: number | undefined; let buildingCode: string | undefined;
        console.log("Floor clicked:", floor);
        if (floor === "20P1") { floorNum = 1; buildingCode = "20P"; }
        else if(floor === "22P1") { floorNum = 1; buildingCode = "22P"; }
        else if(floor === "22P3") { floorNum = 3; buildingCode = "22P"; }
        else if(floor === "22P4") { floorNum = 4; buildingCode = "22P"; }
        else if(floor === "C1") { floorNum = 1; buildingCode = "CH"; }
        else if(floor === "FK1") { floorNum = 1; buildingCode = "FK"; }
        else if(floor === "BL1") { floorNum = 1; buildingCode = "BL"; }
        else if(floor === "BM1") { floorNum = 1; buildingCode = "BM"; }
        clearPathPolyline();
        setSelectedNode(null); setNodeForm(null); setConnectingNode(null); setEditMode('none');
        setSelectedFloor(floor);
        if (mapRef.current) {
            if (floor === "C1") mapRef.current.setCenter(chestnutHillParkingLotCoords);
            else if (floor === "FK1" || floor === "BL1") mapRef.current.setCenter(faulknerEntranceCoords);
            else if (floor === "BM1") mapRef.current.setCenter(mainCampEntranceCoords);
            else mapRef.current.setCenter(patriotPlaceParkingLotCoords);
            mapRef.current.setZoom(19);
        }
        fetchNodes(floorNum, buildingCode);
    }, [selectedFloor, fetchNodes, clearPathPolyline, loadingNodes]);

    const onLoad = useCallback((map: google.maps.Map) => {
        console.log("Map loaded"); mapRef.current = map;
        handleMapLoad(map);
        map.setCenter(patriotPlaceParkingLotCoords); map.setZoom(16);
    }, [handleMapLoad]);

    const onUnmount = useCallback(() => {
        console.log("Map unmounted");
        if (requestTimeoutRef.current) window.clearTimeout(requestTimeoutRef.current);
        if (directionsRendererRef.current) directionsRendererRef.current.setMap(null);
        clearFloorPlanOverlays(); clearPathPolyline(); mapRef.current = null;
    }, [clearFloorPlanOverlays, clearPathPolyline]);

    const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (!isAdmin || loadingNodes) return;

        if (editMode === 'connect' && connectingNode) {
            console.log("Cancelling connection attempt."); setConnectingNode(null);
        }
        else if (nodeForm && !selectedNode) {
             console.log("Closing new node form."); setNodeForm(null);
        }
         else if (editMode === 'none' && e.latLng && selectedFloor) {
             console.log("Opening new node form.");
             let building = ''; let floor = 0;
             if (selectedFloor === '20P1') { building = '20P'; floor = 1; }
             else if (selectedFloor === '22P1') { building = '22P'; floor = 1; }
             else if (selectedFloor === '22P3') { building = '22P'; floor = 3; }
             else if (selectedFloor === '22P4') { building = '22P'; floor = 4; }
             else if (selectedFloor === 'C1') { building = 'CH'; floor = 1; }
             else if (selectedFloor === 'FK1') { building = 'FK'; floor = 1; }
             else if (selectedFloor === 'BL1') { building = 'BL'; floor = 1; }
             else if (selectedFloor === 'BM1') { building = 'BM'; floor = 1; }
             if (building && floor) {
                 setNodeForm({ name: '', lat: e.latLng.lat(), lng: e.latLng.lng(), connections: [], building: building, floor: floor });
                 setSelectedNode(null); setConnectingNode(null);
             } else { alert("Please ensure a valid floor is selected."); }
         }
     }, [isAdmin, editMode, connectingNode, nodeForm, selectedNode, selectedFloor, loadingNodes]);

    const handleNodeClick = useCallback(async (node: MapNode) => {
        if (!isAdmin || loadingNodes) return;
        console.log(`Node ${node.name} clicked. Mode: ${editMode}`);

        if (editMode === 'connect') {
            if (!connectingNode) {
                console.log(`Connecting from ${node.name}`); setConnectingNode(node); setSelectedNode(null); setNodeForm(null);
            } else {
                const startNode = connectingNode; const endNode = node;
                console.log(`Connecting ${startNode.name} to ${endNode.name}`); setConnectingNode(null);
                if (startNode.name === endNode.name || startNode.connections.includes(endNode.name) || endNode.connections.includes(startNode.name)) return;
                const updatedStart: MapNode = { ...startNode, connections: [...startNode.connections, endNode.name] };
                const updatedEnd: MapNode = { ...endNode, connections: [...endNode.connections, startNode.name] };
                setNodes(prev => prev.map(n => n.name === startNode.name ? updatedStart : n.name === endNode.name ? updatedEnd : n ));
                try {
                    const r1 = await updateNodeOnBackend(updatedStart); const r2 = await updateNodeOnBackend(updatedEnd);
                    if (!r1 || !r2) throw new Error("Backend update failed.");
                    console.log("Connection saved."); fetchNodes(node.floor, node.building);
                } catch (err) {
                    console.error("Connection save failed:", err); alert("Error saving connection.");
                    setNodes(prev => prev.map(n => n.name === startNode.name ? startNode : n.name === endNode.name ? endNode : n ));
                    fetchNodes(node.floor, node.building);
                }
            }
        } else if (editMode === 'drag') {
             console.log(`Selecting ${node.name} (drag mode)`); setSelectedNode(node); setNodeForm(null); setConnectingNode(null);
        } else {
             console.log(`Selecting ${node.name} (view mode)`); setSelectedNode(node); setNodeForm(null); setConnectingNode(null);
        }
    }, [isAdmin, editMode, connectingNode, nodes, updateNodeOnBackend, fetchNodes, loadingNodes]);

    const handleNodeDragEnd = useCallback(async (e: google.maps.MapMouseEvent, node: MapNode) => {
        if (!isAdmin || editMode !== 'drag' || !e.latLng || loadingNodes) return;
        pushUndoState();
        const newLat = e.latLng.lat(); const newLng = e.latLng.lng();
        console.log(`Node ${node.name} dragged to: ${newLat}, ${newLng}`);
        const updatedNodeData: MapNode = { ...node, lat: newLat, lng: newLng };
        setNodes(prev => prev.map(n => (n.name === node.name ? updatedNodeData : n)));
        const updateResult = await updateNodeOnBackend(updatedNodeData);
        if (!updateResult) {
            console.error(`Drag update failed for ${node.name}. Reverting.`); alert(`Error saving position for ${node.name}.`);
            setNodes(prev => prev.map(n => (n.name === node.name ? node : n)));
        } else {
            console.log(`Node ${node.name} position saved.`);
            fetchNodes(node.floor, node.building);
        }
    }, [isAdmin, editMode, updateNodeOnBackend, fetchNodes, loadingNodes, pushUndoState]);

    const handleNodeFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nodeForm || loadingNodes) return;
        pushUndoState();
        if (!nodeForm.name || !nodeForm.building || !nodeForm.floor || nodeForm.lat === undefined || nodeForm.lng === undefined) {
             alert("Please fill required fields."); return;
        }
        const nodeDataToSend: MapNode = {
            name: nodeForm.name, lat: nodeForm.lat, lng: nodeForm.lng,
            connections: nodeForm.connections || [],
            building: nodeForm.building, floor: nodeForm.floor,
        };
        try {
            const method = selectedNode ? 'PUT' : 'POST';
            const url = selectedNode ? `/api/nodes/${selectedNode.name}` : '/api/nodes';
            console.log(`Submitting ${method} node: ${nodeDataToSend.name}`);
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nodeDataToSend) });
            if (!res.ok) { let msg = `HTTP ${res.status}: ${res.statusText}.`; try { msg += ` ${(await res.json()).message || ''}`; } catch (err) {} throw new Error(msg); }
            const resultNode = await res.json();
            console.log(`Node ${method} success:`, resultNode);
            setNodeForm(null); setSelectedNode(null);
            fetchNodes(resultNode.floor, resultNode.building);
        } catch (e: any) { console.error('Node submit failed:', e); alert(`Error: ${e.message}`); }
    };

    const handleNodeDelete = async () => {
        if (!selectedNode || loadingNodes) return;
        pushUndoState();
        if (!window.confirm(`Delete node "${selectedNode.name}"? Cannot be undone.`)) return;
        const { name: nodeNameToDelete, floor, building } = selectedNode;
        setSelectedNode(null); setNodeForm(null);
        try {
            console.log(`Deleting node ${nodeNameToDelete}`);
            const res = await fetch(`/api/nodes/${nodeNameToDelete}`, { method: 'DELETE' });
            if (!res.ok) { let msg = `HTTP ${res.status}: ${res.statusText}.`; try { msg += ` ${(await res.json()).message || ''}`; } catch (err) {} throw new Error(msg); }
            console.log("Node delete success:", await res.json()); alert(`Node "${nodeNameToDelete}" deleted.`);
            fetchNodes(floor, building);
        } catch (e: any) { console.error('Node delete failed:', e); alert(`Error: ${e.message}.`); fetchNodes(floor, building); }
    };

    const [activeDep, setActiveDep] = useState<string | null>(null);

    const handleVoiceCommand = useCallback((transcript: string) => {
        const normalized = transcript.toLowerCase().trim();
        console.log("Handling voice command:", normalized);
        let targetLocation: string | null = null;

        if (/\b(20\s*patriot|twenty\s*patriot|patriot\s*20)\b/.test(normalized)) targetLocation = "20patriot";
        else if (/\b(22\s*patriot|twenty[-\s]*two\s*patriot|patriot\s*22)\b/.test(normalized)) targetLocation = "22patriot";
        else if (/\b(chestnut|just not)\b/.test(normalized)) targetLocation = "chestnut";
        else if (/\b(faulkner|falconer)\b/.test(normalized)) targetLocation = "faulkner";
        else if (/\b(belkin)\b/.test(normalized)) targetLocation = "belkin";
        else if (/\b(main)\b/.test(normalized)) targetLocation = "main";

        if (targetLocation) {
            setActiveDep(targetLocation);
            console.log("Set activeDep:", targetLocation);
            let coordsToCenter: google.maps.LatLngLiteral | undefined;
            if (targetLocation.includes("20")) coordsToCenter = patriotPlaceParkingLotCoords;
            else if (targetLocation.includes("22")) coordsToCenter = patriotPlaceParkingLotCoords;
            else if (targetLocation === "chestnut") coordsToCenter = chestnutHillParkingLotCoords;
            else if (targetLocation === "faulkner" || targetLocation === "belkin") coordsToCenter = faulknerEntranceCoords;
            else if (targetLocation === "main") coordsToCenter = mainCampEntranceCoords;

            if (coordsToCenter && mapRef.current) {
                mapRef.current.setCenter(coordsToCenter);
                mapRef.current.setZoom(17);
            }
        }

        const currentActiveDep = activeDep || targetLocation;
        if (currentActiveDep) {
            console.log("Checking floor command for context:", currentActiveDep);
            let targetFloor: string | null = null;
            const floorNumMatch = normalized.match(/\b(one|1|three|3|four|4|main)\b/);
            if (floorNumMatch) {
                const floorNumStr = floorNumMatch[0];

                if (currentActiveDep === "20patriot") {
                    if (floorNumStr === 'one' || floorNumStr === '1') targetFloor = "20P1";
                } else if (currentActiveDep === "22patriot") {
                    if (floorNumStr === 'one' || floorNumStr === '1') targetFloor = "22P1";
                    else if (floorNumStr === 'three' || floorNumStr === '3') targetFloor = "22P3";
                    else if (floorNumStr === 'four' || floorNumStr === '4') targetFloor = "22P4";
                } else if (currentActiveDep === "chestnut" && (floorNumStr === 'one' || floorNumStr === '1')) {
                    targetFloor = "C1";
                } else if (currentActiveDep === "faulkner" && (floorNumStr === 'one' || floorNumStr === '1' || floorNumStr === 'main')) {
                    targetFloor = "FK1";
                } else if (currentActiveDep === "belkin" && (floorNumStr === 'one' || floorNumStr === '1')) {
                    targetFloor = "BL1";
                } else if (currentActiveDep === "main" && (floorNumStr === 'one' || floorNumStr === '1')) {
                    targetFloor = "BM1";
                }
            }

            if (targetFloor && targetFloor !== selectedFloor) {
                console.log("Voice switching to floor:", targetFloor);
                handleFloorClick(targetFloor);
            } else if (targetFloor) {
                console.log("Voice requested current floor:", targetFloor);
            }
        } else {
            console.log("No location context for floor command.");
        }
    }, [activeDep, selectedFloor, handleFloorClick]);

    let voiceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const toggleEditMode = (mode: EditMode) => {
        if (loadingNodes) return;
        setEditMode(prevMode => {
            const newMode = prevMode === mode ? 'none' : mode;
            console.log("Toggling edit mode to:", newMode);
            setSelectedNode(null); setNodeForm(null); setConnectingNode(null);
            return newMode;
        });
    };

    useEffect(() => {
        if (!RotatedOverlay || !boundsP20 || !boundsP22F3 || !boundsP22F4 || !boundsC1 || !boundsF1 || !boundsB1 || Object.keys(floorPlanOverlaysRef.current).length > 0) return;
        console.log("Initializing RotatedOverlay instances...");
        try {
            floorPlanOverlaysRef.current = {
                '20P1': new google.maps.GroundOverlay("/20-Patriot-Place-Floor1.png", boundsP20, { clickable: false }),
                '22P1': new google.maps.GroundOverlay("/22-Patriot-Place-Floor1.png", boundsP22F1, { clickable: false }),
                '22P3': new google.maps.GroundOverlay("/22-Patriot-Place-Floor3.png", boundsP22F3, { clickable: false }),
                '22P4': new google.maps.GroundOverlay("/22-Patriot-Place-Floor4.png", boundsP22F4, { clickable: false }),
                'C1': new google.maps.GroundOverlay("/Chestnut-Revised.png", boundsC1, { clickable: false }),
                'FK1': new google.maps.GroundOverlay("/Revised_Faulkner_Parking_Lots.png", boundsF1, { clickable: false }),
                'BL1': new google.maps.GroundOverlay("/BelkinLab.png", boundsB1, { clickable: false }),
                'BM1': new google.maps.GroundOverlay("/Brighams-Main.png", boundsBM1, { clickable: false })
            };
            console.log("Overlay instances created:", Object.keys(floorPlanOverlaysRef.current));
            if (mapRef.current) {
                 console.log(`Overlays ready, ensuring overlay for initial floor '${selectedFloor}' is loaded.`);
                 loadFloorPlans(mapRef.current);
            }
        } catch (error) {
            console.error("Error creating overlay instances:", error); alert("Error loading floor plan images.");
        }
    }, [RotatedOverlay, boundsP20, boundsP22F3, boundsP22F4, boundsC1, boundsF1, boundsB1, selectedFloor, handleFloorClick, loadFloorPlans]);

    useEffect(() => {
        if (!mapRef.current || Object.keys(floorPlanOverlaysRef.current).length === 0 || !selectedFloor) return;
        console.log(`Selected floor changed to: ${selectedFloor}. Updating overlays visibility.`);
        loadFloorPlans(mapRef.current);
    }, [selectedFloor, loadFloorPlans]);

    useEffect(() => { console.log("Nodes state changed:", nodes.length); }, [nodes]);

    useEffect(() => {
        if (selectedNode && !nodes.find(n => n.name === selectedNode.name)) {
            console.log(`Selected node ${selectedNode.name} removed. Deselecting.`); setSelectedNode(null);
        }
    }, [nodes, selectedNode]);

    useEffect(() => {
        if (!transcript) return;
        if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current);
        voiceTimeoutRef.current = setTimeout(() => {
            const normalized = transcript.toLowerCase().trim();
            const hasLoc = /\b(patriot|chestnut|just not|faulkner|falconer|belkin)\b/.test(normalized);
            const hasFloor = /\b(one|1|three|3|four|4|main)\b/.test(normalized);
            if (hasLoc || hasFloor) handleVoiceCommand(normalized);
            if (normalized.includes("open video")) setIsVideoOpen(true);
            else if (normalized.includes("close video")) setIsVideoOpen(false);
            voiceTimeoutRef.current = null;
        }, 750);
        return () => { if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current); };
    }, [transcript, handleVoiceCommand]);

    /**
     * Redraws all connection polylines whenever nodes change.
     * Adds click listeners for connection deletion.
     * @returns {void}
     */
    useEffect(() => {
        clearPathPolyline();
        nodes.forEach(node => {
            node.connections.forEach(connectionName => {
                const connectedNode = nodes.find(n => n.name === connectionName);
                if (connectedNode && node.name < connectionName && mapRef.current) {
                    const line = new google.maps.Polyline({
                        path: [
                            { lat: node.lat, lng: node.lng },
                            { lat: connectedNode.lat, lng: connectedNode.lng }
                        ],
                        geodesic: true,
                        strokeColor: "#ff0000",
                        strokeOpacity: 0.6,
                        strokeWeight: 3,
                        zIndex: 1
                    });
                    line.addListener('click', () => {
                        if (isAdmin && editMode === 'none') {
                            setSelectedConnection({ from: node, to: connectedNode });
                        }
                    });
                    pathPolylineRef.current.push(line);
                    line.setMap(mapRef.current);
                }
            });
        });
    }, [nodes, clearPathPolyline, isAdmin, editMode]);

    /**
     * Handles editing a connection between two nodes, updates backend and state.
     * @async
     * @returns {Promise<void>}
     */
    const handleEditConnection = useCallback(async () => {
        if (!selectedConnection) return;
        pushUndoState();
        const oldFrom = selectedConnection.from;
        const oldTo = selectedConnection.to;
        const newFromName = editFromName || oldFrom.name;
        const newToName = editToName || oldTo.name;
        if (newFromName === newToName) {
            setEditError("Cannot connect a node to itself.");
            return;
        }

        // No duplicate connection
        const newFrom = nodes.find(n => n.name === newFromName);
        const newTo = nodes.find(n => n.name === newToName);
        if (!newFrom || !newTo) {
            setEditError("Invalid node selection.");
            return;
        }
        if (newFrom.connections.includes(newTo.name)) {
            setEditError("Connection already exists between selected nodes.");
            return;
        }
        setEditError(null);
        const updatedOldFrom: MapNode = { ...oldFrom, connections: oldFrom.connections.filter(n => n !== oldTo.name) };
        const updatedOldTo: MapNode = { ...oldTo, connections: oldTo.connections.filter(n => n !== oldFrom.name) };
        const updatedNewFrom: MapNode = { ...newFrom, connections: [...newFrom.connections, newTo.name] };
        const updatedNewTo: MapNode = { ...newTo, connections: [...newTo.connections, newFrom.name] };
        setNodes(prev => prev.map(n => {
            if (n.name === oldFrom.name) return updatedOldFrom;
            if (n.name === oldTo.name) return updatedOldTo;
            if (n.name === newFrom.name) return updatedNewFrom;
            if (n.name === newTo.name) return updatedNewTo;
            return n;
        }));
        try {
            await Promise.all([
                updateNodeOnBackend(updatedOldFrom),
                updateNodeOnBackend(updatedOldTo),
                updateNodeOnBackend(updatedNewFrom),
                updateNodeOnBackend(updatedNewTo)
            ]);
            fetchNodes(newFrom.floor, newFrom.building);
            setSelectedConnection(null);
            setEditingEnd(null);
            setEditFromName(null);
            setEditToName(null);
        } catch (err) {
            setEditError("Error updating connection.");
            fetchNodes(newFrom.floor, newFrom.building);
        }
    }, [selectedConnection, editFromName, editToName, nodes, updateNodeOnBackend, fetchNodes, pushUndoState]);

    /**
     * Handles deleting a connection between two nodes, updates backend and state.
     * @async
     * @returns {Promise<void>}
     */
    const handleDeleteConnection = useCallback(async () => {
        if (!selectedConnection) return;
        pushUndoState();
        const { from, to } = selectedConnection;
        const updatedFrom: MapNode = { ...from, connections: from.connections.filter(n => n !== to.name) };
        const updatedTo: MapNode = { ...to, connections: to.connections.filter(n => n !== from.name) };
        setNodes(prev => prev.map(n => n.name === from.name ? updatedFrom : n.name === to.name ? updatedTo : n));
        try {
            const r1 = await updateNodeOnBackend(updatedFrom);
            const r2 = await updateNodeOnBackend(updatedTo);
            if (!r1 || !r2) throw new Error("Backend update failed.");
            fetchNodes(from.floor, from.building);
        } catch (err) {
            alert("Error deleting connection.");
            setNodes(prev => prev.map(n => n.name === from.name ? from : n.name === to.name ? to : n));
            fetchNodes(from.floor, from.building);
        } finally {
            setSelectedConnection(null);
        }
    }, [selectedConnection, updateNodeOnBackend, fetchNodes, pushUndoState]);

    /**
     * Manages Google Maps Circle overlays for nodes
     * Removes all previous circles and creates new ones for current nodes.
     */
    useEffect(() => {
        // remove all previous circles
        circleRefs.current.forEach(circle => circle.setMap(null));
        circleRefs.current = [];
        if (!mapRef.current) return;
        // add new circles for each node
        nodes.forEach(node => {
            const circle = new window.google.maps.Circle({
                map: mapRef.current!,
                center: { lat: node.lat, lng: node.lng },
                radius: 0.6,
                strokeColor: selectedNode?.name === node.name ? '#0000FF' : (connectingNode?.name === node.name ? '#00FF00' : '#FF0000'),
                strokeWeight: 2,
                fillColor: selectedNode?.name === node.name ? '#AAAAFF' : (connectingNode?.name === node.name ? '#AAFFAA' : '#FFAAAA'),
                fillOpacity: 0.8,
                clickable: isAdmin,
                draggable: isAdmin && editMode === 'drag',
                zIndex: 2
            });

            circle.addListener('click', () => handleNodeClick(node));
            circle.addListener('dragend', (e: google.maps.MapMouseEvent) => handleNodeDragEnd(e, node));
            circleRefs.current.push(circle);
        });
    }, [nodes, mapRef.current, selectedNode, connectingNode, isAdmin, editMode, handleNodeClick, handleNodeDragEnd]);

    // render visual of node when node creation form is open
    useEffect(() => {
        // only show a temp circle if we're adding a new node
        if (!mapRef.current || !nodeForm || nodeForm.name || !nodeForm.lat || !nodeForm.lng) return;

        const tempCircle = new google.maps.Circle({
            map: mapRef.current,
            center: { lat: nodeForm.lat, lng: nodeForm.lng },
            radius: 0.6,
            strokeColor: '#5555FF',
            strokeWeight: 2,
            fillColor: '#AAAADD',
            fillOpacity: 0.7,
            zIndex: 3
        });

        // remove circle when node form closes
        return () => {
            tempCircle.setMap(null);
        };
    }, [nodeForm]);

    useEffect(() => {
        console.log('Current nodes:', nodes.map(n => n.name));
    }, [nodes]);

    const toggleSidebarGroup = (group: string) => setSidebarGroups(s => ({ ...s, [group]: !s[group] }));

    return (
        <div className="w-full h-screen absolute inset-0 overflow-hidden flex flex-col">
            <HomePageHeader />
            <div className="flex-grow relative"> {/* Map Container */}
                {loadingNodes && (
                    <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/50 backdrop-blur-sm">
                        <div className="flex items-center gap-2 p-4 bg-white rounded shadow-md">
                            <Loader2 className="animate-spin h-5 w-5 text-blue-600" />
                            <span className="text-gray-700">Loading Nodes...</span>
                        </div>
                    </div>
                )}

                <GoogleMap
                    onLoad={onLoad} onUnmount={onUnmount} mapContainerStyle={{ width: '100%', height: '100%' }}
                    options={{ mapTypeId: 'roadmap', streetViewControl: false, mapTypeControl: false, fullscreenControl: false, zoomControl: true, draggable: true, clickableIcons: false, gestureHandling: 'cooperative', styles: [ { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }, { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] }, { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] } ] }}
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

                    {selectedNode && !nodeForm && editMode !== 'connect' && (
                         <div className="absolute left-1/2 top-20 z-50 bg-white border border-gray-300 rounded shadow-lg p-4 max-w-xs" style={{ transform: 'translateX(-50%)' }}>
                            <h3 className="font-bold text-lg mb-2">Node: {selectedNode.name}</h3>
                            <div className="text-sm space-y-1">
                                <div><span className="font-semibold">Lat:</span> {selectedNode.lat.toFixed(6)}</div>
                                <div><span className="font-semibold">Lng:</span> {selectedNode.lng.toFixed(6)}</div>
                                <div><span className="font-semibold">Building:</span> {selectedNode.building}</div>
                                <div><span className="font-semibold">Floor:</span> {selectedNode.floor}</div>
                                <div className="max-h-20 overflow-y-auto"><span className="font-semibold">Connections:</span> {selectedNode.connections.join(', ') || 'None'}</div>
                            </div>
                            <div className="mt-3 flex gap-2">
                                <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm" onClick={() => setNodeForm(selectedNode)}>Edit</button>
                                <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm" onClick={handleNodeDelete}>Delete</button>
                                <button className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded text-sm" onClick={() => setSelectedNode(null)}>Close</button>
                            </div>
                         </div>
                    )}

                    {/* Node creation form */}
                    {nodeForm && (
                        <div className="absolute top-6 right-6 z-50 w-[360px] max-w-[90vw] bg-[#d0e0e4] shadow-xl rounded-lg overflow-hidden">
                            <div className="p-6 max-h-[75vh] overflow-y-auto">
                            <h2 className="text-xl font-semibold mb-4">{selectedNode ? `Edit Node: ${selectedNode.name}` : 'Add New Node'}</h2>
                            <form onSubmit={handleNodeFormSubmit} className="flex flex-col gap-4">
                                <label className="flex flex-col gap-1"><span className="font-medium">Name:</span><input type="text" value={nodeForm.name || ''} onChange={e => setNodeForm(f => ({ ...f, name: e.target.value }))} required disabled={!!selectedNode} className="border border-gray-400 rounded-md px-3 py-2 bg-white focus:ring-2 focus:bg-gray-200 disabled:bg-gray-100" aria-label="Node Name"/>{!!selectedNode && <span className="text-xs text-gray-600">Cannot change name.</span>}</label>
                                <div className="flex gap-4"><label className="flex flex-col gap-1 w-1/2"><span className="font-medium">Latitude:</span><input type="number" step="any" value={nodeForm.lat ?? ''} onChange={e => setNodeForm(f => ({ ...f, lat: parseFloat(e.target.value) || 0 }))} required className="border border-gray-400 rounded-md px-3 py-2 bg-white focus:ring-2 focus:bg-gray-200" aria-label="Node Latitude"/></label><label className="flex flex-col gap-1 w-1/2"><span className="font-medium">Longitude:</span><input type="number" step="any" value={nodeForm.lng ?? ''} onChange={e => setNodeForm(f => ({ ...f, lng: parseFloat(e.target.value) || 0 }))} required className="border border-gray-400 rounded-md px-3 py-2 bg-white focus:ring-2 focus:bg-gray-200" aria-label="Node Longitude"/></label></div>
                                <div className="flex gap-4"><label className="flex flex-col gap-1 w-1/2"><span className="font-medium">Building:</span><select value={nodeForm.building || ''} onChange={(e) => { const b = e.target.value; let floors = []; if(b==='20P') floors=[1]; else if(b==='22P') floors=[1,3,4]; else if(b==='CH'||b==='FK'||b==='BL') floors=[1]; else if(b==='BM') floors=[1]; setNodeForm(f => ({ ...f, building: b, floor: floors[0] }));}} required className="border border-gray-400 rounded-md px-3 py-2 bg-white focus:ring-2 focus:bg-gray-200 h-[42px]" aria-label="Node Building"><option value="" disabled>Select</option><option value="20P">20 Patriot</option><option value="22P">22 Patriot</option><option value="CH">Chestnut Hill</option><option value="FK">Faulkner</option><option value="BL">Belkin Lab</option><option value="BM">Main Campus</option></select></label><label className="flex flex-col gap-1 w-1/2"><span className="font-medium">Floor:</span><select value={nodeForm.floor ?? ''} onChange={e => setNodeForm(f => ({ ...f, floor: parseInt(e.target.value,10)||undefined }))} required disabled={!nodeForm.building} className="border border-gray-400 rounded-md px-3 py-2 bg-white focus:ring-2 focus:bg-gray-200 disabled:bg-gray-100 h-[42px]" aria-label="Node Floor"><option value="" disabled>Select</option>{nodeForm.building==='20P'&&<option value={1}>1</option>}{nodeForm.building==='22P'&&(<> <option value={1}>1</option><option value={3}>3</option><option value={4}>4</option></>)}{nodeForm.building==='CH'&&<option value={1}>1</option>}{nodeForm.building==='FK'&&<option value={1}>1</option>}{nodeForm.building==='BL'&&<option value={1}>1</option>}{nodeForm.building==='BM' && <option value={1}>1</option>}</select></label></div>
                                <label className="flex flex-col gap-1"><span className="font-medium">Connections:</span><input type="text" readOnly value={nodeForm.connections?.join(', ') || 'None'} className="border border-gray-300 rounded-md px-3 py-2 bg-gray-100 cursor-not-allowed" aria-label="Node Connections"/><span className="text-xs text-gray-600">Use 'Connect Nodes' mode.</span></label>
                                <div className="flex gap-3 mt-4"><button type="submit" className="bg-[#1e2d24] hover:bg-[#2f3e35] text-white px-4 py-2 rounded-md">{selectedNode?'Update':'Add'}</button><button type="button" className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md" onClick={()=>{setNodeForm(null); setSelectedNode(null);}}>Cancel</button>{selectedNode&&<button type="button" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md ml-auto" onClick={handleNodeDelete}>Delete</button>}</div>
                            </form>
                        </div>
                        </div>
                    )}

                    {/* Sidebar and toggle*/}
                    <div className="absolute top-0 left-0 z-40 flex items-start">
                        {isSidebarOpen && (
                            <div className="w-80 max-h-[calc(100vh-100px)] overflow-y-auto rounded-2xl shadow-xl bg-[#FBF8F3] backdrop-blur-md p-4 sm:p-6 flex flex-col gap-2 pointer-events-auto">

                                {/* Building/floor groups */}
                                <SidebarGroup label="20 Patriot Place" expanded={sidebarGroups['20 Patriot']} onToggle={() => toggleSidebarGroup('20 Patriot')}>
                                    <button onClick={()=>handleFloorClick("20P1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-gray-200 ${selectedFloor==='20P1'?'bg-gray-200 text-white':''}`}>Floor 1</button>
                                    {/*<button onClick={()=>handleFloorClick("F1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-gray-200 ${selectedFloor==='F1'?'bg-gray-200 text-white':''}`}>Floor 1</button>*/}
                                </SidebarGroup>
                                <SidebarGroup label="22 Patriot Place" expanded={sidebarGroups['22 Patriot']} onToggle={() => toggleSidebarGroup('22 Patriot')}>
                                    <button onClick={()=>handleFloorClick("22P1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='22P1'?'bg-gray-200 text-white':''}`}>Floor 1</button>
                                    <button onClick={()=>handleFloorClick("22P3")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='22P3'?'bg-gray-200 text-white':''}`}>Floor 3</button>
                                    {/*<button onClick={()=>handleFloorClick("F3")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='F3'?'bg-gray-200 text-white':''}`}>Floor 3</button>*/}
                                    <button onClick={()=>handleFloorClick("22P4")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='22P4'?'bg-gray-200 text-white':''}`}>Floor 4</button>
                                    {/*<button onClick={()=>handleFloorClick("F4")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='F4'?'bg-gray-200 text-white':''}`}>Floor 4</button>*/}
                                </SidebarGroup>
                                <SidebarGroup label="Chestnut Hill" expanded={sidebarGroups['Chestnut Hill']} onToggle={() => toggleSidebarGroup('Chestnut Hill')}>
                                  <button onClick={()=>handleFloorClick("C1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='C1'?'bg-gray-200 text-white':''}`}>Floor 1</button>
                                </SidebarGroup>
                                <SidebarGroup label="Faulkner" expanded={sidebarGroups['Faulkner']} onToggle={() => toggleSidebarGroup('Faulkner')}>
                                  <button onClick={()=>handleFloorClick("FK1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='FK1'?'bg-gray-200 text-white':''}`}>Faulkner Main Floor 1</button>
                                <button onClick={()=>handleFloorClick("BL1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-gray-200 ${selectedFloor==='BL1'?'bg-gray-200':''}`}>Belkin Labs Floor 1</button>
                                </SidebarGroup>
                                <SidebarGroup label="Main Campus" expanded={sidebarGroups['Main Campus']} onToggle={() => toggleSidebarGroup('Main Campus')}>
                                  <button onClick={()=>handleFloorClick("BM1")} className={`w-full text-sm px-3 py-2 rounded hover:bg-blue-50 ${selectedFloor==='FK1'?'bg-gray-200 text-white':''}`}>Main Campus</button>
                                </SidebarGroup>
                            </div>
                        )}

                        {/* Collapse toggle */}
                        <button
                            onClick={() => setIsSidebarOpen(prev => !prev)}
                            className="bg-[#FBF8F3] shadow-md rounded-r-md px-2 py-2 hover:bg-gray-100 transition-all mt-4 z-30"
                            style={{ marginLeft: isSidebarOpen ? '-12px' : '0' }}
                        >
                            {isSidebarOpen ? '❮' : '❯'}
                        </button>
                    </div>

                    {/* Mode toggle*/}
                    {isAdmin && selectedFloor && (
                        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-40 flex items-center gap-2 bg-white/80 rounded-xl shadow border border-[#D0E2E6] px-3 py-2 pointer-events-auto">
                            <button
                                onClick={()=>toggleEditMode('drag')}
                                className={`p-2 rounded-md border ${editMode==='drag' ? 'bg-[#9EC3C0] text-white border-[#9EC3C0]' : 'hover:bg-[#D0E2E6] border-[#D0E2E6] bg-white text-[#669295]'}`}
                                title="Drag"
                            >
                                <Move size={22}/>
                            </button>
                            <button
                                onClick={()=>toggleEditMode('connect')}
                                className={`p-2 rounded-md border ${editMode==='connect' ? 'bg-[#9EC3C0] text-white border-[#9EC3C0]' : 'hover:bg-[#D0E2E6] border-[#D0E2E6] bg-white text-[#669295]'}`}
                                title="Connect"
                            >
                                <Minus size={22}/>
                            </button>
                            <span className="text-sm self-center ml-2 text-[#669295] font-medium">{editMode==='none'?"Mode: View/Add/Edit":editMode==='drag'?"Mode: Drag":editMode==='connect'&&!connectingNode?"Mode: Connection. Click 1st node":`Connecting: ${connectingNode?.name}. Click 2nd.`}</span>
                        </div>
                    )}

                    {/* Exit Edit Map button*/}
                    <div className="absolute top-0 right-0 z-20 flex items-start p-2">
                        <button
                            onClick={() => navigate('/directory')}
                            className="bg-[#E1C16E] hover:bg-[#bd9f51] text-white font-medium py-2 px-4 rounded-md shadow transition-colors pointer-events-auto border border-[#D0E2E6]"
                        >
                            Go to Main Map
                        </button>
                    </div>

                    {/* Connection delete/edit modal */}
                    {selectedConnection && (
                        <div className="absolute left-1/2 top-32 z-50 bg-white border border-gray-300 rounded shadow-lg p-4 max-w-xs" style={{ transform: 'translateX(-50%)' }}>
                            <h3 className="font-bold text-lg mb-2">Edit Connection</h3>
                            <div className="text-sm mb-4 flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                    {editingEnd === 'from' ? (
                                        <select
                                            value={editFromName ?? selectedConnection.from.name}
                                            onChange={e => setEditFromName(e.target.value)}
                                            className="border rounded px-2 py-1"
                                        >
                                            {nodes.filter(n => n.name !== (editToName || selectedConnection.to.name)).map(n => (
                                                <option key={n.name} value={n.name}>{n.name}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <>
                                            <span className="font-semibold">{editFromName || selectedConnection.from.name}</span>
                                            <button className="ml-2 text-xs text-blue-600 underline" onClick={() => { setEditingEnd('from'); setEditFromName(selectedConnection.from.name); }}>Edit</button>
                                        </>
                                    )}
                                    <span>↔</span>
                                    {editingEnd === 'to' ? (
                                        <select
                                            value={editToName ?? selectedConnection.to.name}
                                            onChange={e => setEditToName(e.target.value)}
                                            className="border rounded px-2 py-1"
                                        >
                                            {nodes.filter(n => n.name !== (editFromName || selectedConnection.from.name)).map(n => (
                                                <option key={n.name} value={n.name}>{n.name}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <>
                                            <span className="font-semibold">{editToName || selectedConnection.to.name}</span>
                                            <button className="ml-2 text-xs text-blue-600 underline" onClick={() => { setEditingEnd('to'); setEditToName(selectedConnection.to.name); }}>Edit</button>
                                        </>
                                    )}
                                </div>
                                {editError && <div className="text-xs text-red-600 mt-1">{editError}</div>}
                            </div>
                            <div className="flex gap-2 mt-2">
                                {(editingEnd !== null) && (
                                    <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm" onClick={handleEditConnection}>Save</button>
                                )}
                                <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm" onClick={handleDeleteConnection}>Delete</button>
                                <button className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded text-sm" onClick={() => { setSelectedConnection(null); setEditingEnd(null); setEditFromName(null); setEditToName(null); setEditError(null); }}>Cancel</button>
                            </div>
                        </div>
                    )}

                    {/* Undo/Redo buttons */}
                    <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-2">
                        <button
                            className="bg-white border border-gray-300 rounded-full shadow-lg px-4 py-2 text-sm font-semibold hover:bg-gray-100"
                            onClick={handleUndo}
                            disabled={undoStack.current.length === 0}
                            title="Undo (Ctrl+Z)"
                        >
                            Undo
                        </button>
                        <button
                            className="bg-white border border-gray-300 rounded-full shadow-lg px-4 py-2 text-sm font-semibold hover:bg-gray-100"
                            onClick={handleRedo}
                            disabled={redoStack.current.length === 0}
                            title="Redo (Ctrl+Y)"
                        >
                            Redo
                        </button>
                    </div>
                </GoogleMap>
            </div>
        </div>
    );
};

export default EditMap;