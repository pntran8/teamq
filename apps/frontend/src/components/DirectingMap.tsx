import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
    GoogleMap,
    DirectionsService,
    DirectionsRenderer,
    TransitLayer
} from '@react-google-maps/api';
import AddressInputBox from "./AddressInputBox.tsx";

type TravelMode = "DRIVING" | "TRANSIT";

// Patriot Place parking and entrances
const patriotPlaceParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.092252294892354,
    lng: -71.26653115057346,
};
const leftEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.092344171652485,
    lng: -71.26666858943464,
};
const rightEntrance1Coords: google.maps.LatLngLiteral = {
    lat: 42.09247625381589,
    lng: -71.26643085933543,
};
const rightEntrance2Coords: google.maps.LatLngLiteral = {
    lat: 42.09261331915553,
    lng: -71.26545542350333,
};

// Chestnut Hill parking and entrance - NOT the right coords
const chestnutHillParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.3210,
    lng: -71.1670,
};
const chestnutHillEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.3212,
    lng: -71.1662,
};

const departmentDestinations: { [key: string]: google.maps.LatLngLiteral } = {
    // Patriot Place departments
    wards: leftEntranceCoords,
    imaging: rightEntrance1Coords,
    urgent: rightEntrance1Coords,
    phlebotomy: rightEntrance1Coords,
    pharmacy: rightEntrance1Coords,
    specialty: rightEntrance2Coords,

    // Chestnut Hill departments
    cardiology: chestnutHillEntranceCoords,
    pediatrics: chestnutHillEntranceCoords,
};

const departmentEndpoints = {
    // Patriot Place endpoints
    imaging: "AD",
    urgent: "AE",
    phlebotomy: "AF",
    pharmacy: "AG",
    specialty: "AH",
    wards: "AI",

    // Chestnut Hill endpoints
    cardiology: "CA",
    pediatrics: "CP",
};

const locationParkingLots: { [key: string]: google.maps.LatLngLiteral } = {
    "20 Patriot Place": patriotPlaceParkingLotCoords,
    "22 Patriot Place": patriotPlaceParkingLotCoords,
    "Chestnut Hill": chestnutHillParkingLotCoords
};

const locations = [
    {
        name: 'Chestnut Hill',
        coords: { lat: 42.3212, lng: -71.1662 },
        departments: ['Cardiology', 'Pediatrics']
    },
    {
        name: '20 Patriot Place',
        coords: { lat: 42.0905, lng: -71.2643 },
        departments: ['Urgent', 'Phlebotomy', 'Pharmacy', 'Specialty']
    },
    {
        name: '22 Patriot Place',
        coords: { lat: 42.0906, lng: -71.2645 },
        departments: ['Wards']
    }
];

const CarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-5h14v5z"/>
        <circle cx="7.5" cy="14.5" r="1.5"/>
        <circle cx="16.5" cy="14.5" r="1.5"/>
    </svg>
);

const TransitIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h12v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zm5.66 3H6.43c.61-.52 2.06-1 5.57-1 3.71 0 5.12.46 5.66 1zM11 7v3H6V7h5zm2 0h5v3h-5V7zm3.5 10h-9c-.83 0-1.5-.67-1.5-1.5V12h12v3.5c0 .83-.67 1.5-1.5 1.5z"/>
        <circle cx="8.5" cy="14.5" r="1.5"/>
        <circle cx="15.5" cy="14.5" r="1.5"/>
    </svg>
);

const DirectingMap: React.FC = ({isLoaded}) => {
    const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
    const [directionsError, setDirectionsError] = useState<string | null>(null);
    const [travelMode, setTravelMode] = useState<TravelMode>("DRIVING");
    const mapRef = useRef<google.maps.Map | null>(null);
    const lastRequestRef = useRef<{startPoint: string | null, destination: google.maps.LatLngLiteral, travelMode: TravelMode, waypoints?: google.maps.DirectionsWaypoint[]} | null>(null);
    const requestInProgressRef = useRef<boolean>(false);
    const requestTimeoutRef = useRef<number | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [expandedLocations, setExpandedLocations] = useState<string[]>([]);
    const [startPoint, setStartPoint] = useState<string | null>(null);
    const [originAddress, setOriginAddress] = useState<string | null>(null);
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
    const [destination, setDestination] = useState<google.maps.LatLngLiteral | null>(null);
    const [parkingLotWaypoint, setParkingLotWaypoint] = useState<google.maps.LatLngLiteral | null>(null);
    const [destinationName, setDestinationName] = useState<string>('');

    const [selectedFloor, setSelectedFloor] = useState<string | null>(null);
    const overlayP20Ref = useRef<any>(null);
    const overlayP22F3Ref = useRef<any>(null);
    const overlayP22F4Ref = useRef<any>(null);

    // creates RotatedOverlay class INSIDE of the component so google is loaded
    class RotatedOverlay extends google.maps.OverlayView {
        private bounds: google.maps.LatLngBounds;
        private imageSrc: string;
        private rotation: number;
        private div: HTMLDivElement | null;

        constructor(bounds: google.maps.LatLngBounds, imageSrc: string, rotation: number) {
            super();
            this.bounds = bounds;
            this.imageSrc = imageSrc;
            this.rotation = rotation;
            this.div = null;
        }

        onAdd() {
            const div = document.createElement("div");
            div.style.borderStyle = "none";
            div.style.borderWidth = "0px";
            div.style.position = "absolute";

            const img = document.createElement("img");
            img.src = this.imageSrc;
            img.style.width = "100%";
            img.style.height = "100%";
            img.style.position = "absolute";
            img.style.transform = `rotate(${this.rotation}deg)`;
            img.style.transformOrigin = "center center";

            div.appendChild(img);
            this.div = div;

            const panes = this.getPanes();
            if(panes != null) {
                panes.overlayLayer.appendChild(div);
            }
        }

        draw(): void {
            const overlayProjection = this.getProjection();
            const sw = overlayProjection.fromLatLngToDivPixel(
                this.bounds.getSouthWest()
            ) as google.maps.Point;
            const ne = overlayProjection.fromLatLngToDivPixel(
                this.bounds.getNorthEast()
            ) as google.maps.Point;

            if (this.div) {
                this.div.style.left = `${sw.x}px`;
                this.div.style.top = `${ne.y}px`;
                this.div.style.width = `${ne.x - sw.x}px`;
                this.div.style.height = `${sw.y - ne.y}px`;
            }
        }

        onRemove() {
            if (this.div) {
                (this.div.parentNode as HTMLElement).removeChild(this.div);
                this.div = null;
            }
        }
    }

    // new state to track if we're ready to submit path finding
    const [readyToSubmit, setReadyToSubmit] = useState<boolean>(false);

    // references for overlays and paths
    const pathPolylineRef = useRef<google.maps.Polyline | null>(null);
    const floorPlanOverlaysRef = useRef<RotatedOverlay[]>([]);

    const directionsRendererOptions = useMemo((): google.maps.DirectionsRendererOptions => {
        return {
            preserveViewport: true,
            suppressMarkers: false
        };
    }, []);

    // TRIES to clear any existing path polyline
    const clearPathPolyline = useCallback(() => {
        if (pathPolylineRef.current) {
            pathPolylineRef.current.setMap(null);
            pathPolylineRef.current = null;
        }
    }, []);

    // TRIES to clear any existing floor plan overlays
    const clearFloorPlanOverlays = useCallback(() => {
        floorPlanOverlaysRef.current.forEach(overlay => {
            overlay.setMap(null);
        });
        floorPlanOverlaysRef.current = [];
    }, []);

    // also tries to clear all routes and visualizations
    const clearAllRoutes = useCallback(() => {
        clearPathPolyline();
        clearFloorPlanOverlays();
        setDirectionsResponse(null);
        // Reset last request reference so a new directions request will be made
        lastRequestRef.current = null;
    }, [clearPathPolyline, clearFloorPlanOverlays]);

    // function: load floor plan overlays
    const loadFloorPlans = useCallback((map: google.maps.Map) => {
        // Clear existing overlays first
        clearFloorPlanOverlays();

        if (!selectedLocation || !selectedLocation.includes("Patriot Place")) {
            return;
        }

        console.log("Loading floor plans for:", selectedLocation, selectedDepartment);

        const boundsP20 = new window.google.maps.LatLngBounds(
            { lat: 42.092543, lng: -71.266610 }, //south, west => west inc = more left
            { lat: 42.093138, lng: -71.265487 } //north, east => east inc = more left
        );
        const boundsP22F3 = new window.google.maps.LatLngBounds(
            { lat: 42.092309, lng: -71.267419 }, //south, west => west inc = more left
            { lat: 42.092912, lng: -71.266224 } //north, east => east inc = more left
        );

        const boundsP22F4 = new window.google.maps.LatLngBounds(
            { lat: 42.092365, lng: -71.267394 }, //south, west => west inc = more left
            { lat: 42.092928, lng: -71.266349 } //north, east => east inc = more left
        );
        const rotationAngle = -18.75;

        overlayP20Ref.current = new RotatedOverlay(boundsP20, "/20-FLOOR1-TRANSPARENT.png", -18.75);
        overlayP22F3Ref.current = new RotatedOverlay(boundsP22F3, "/22-FLOOR3-BASIC-1-TRANSPARENT.png", -52.95);
        overlayP22F4Ref.current = new RotatedOverlay(boundsP22F4, "/22-FLOOR4-TRANSPARENT.png", -53);

        overlayP20Ref.current.setMap(map);
        console.log("Overlay P20 added", overlayP20Ref.current);
    }, [selectedLocation, selectedDepartment, clearFloorPlanOverlays]);

    // function: render BFS path
    const renderBFSPath = useCallback(async (map: google.maps.Map) => {
        if (!destination || !parkingLotWaypoint || !destinationName) {
            console.log("Missing data for BFS path rendering");
            return;
        }

        clearPathPolyline(); // call to clear any existing path

        // set filePath based on location
        let filePath = "src/pathfinding/pathfindingNodes.json";

        //@TODO: need to make the chestnut hill stuff
        if (selectedLocation === "Chestnut Hill") {
            filePath = "src/pathfinding/chestnutHillNodes.json";
        }

        console.log("Rendering BFS path with data:", {
            filePath,
            parkingLotWaypoint,
            destination,
            destinationName
        });

        // fetches graph from backend
        try {
            const rawResponse = await fetch('/api/mapping', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    //@TODO: is this the things we want to pass in??
                    filePath: filePath,
                    startLat: parkingLotWaypoint.lat,
                    startLong: parkingLotWaypoint.lng,
                    destLat: destination.lat,
                    destLong: destination.lng,
                    destName: destinationName
                })
            });

            if (!rawResponse.ok) {
                throw new Error(`API returned ${rawResponse.status}`);
            }

            const content = await rawResponse.json();
            console.log("API response for BFS path:", content);

            const coords = [];
            if (content && content.graphArr && content.graphArr.length > 0) {
                for (let i = 0; i < content.graphArr.length; i++) {
                    coords.push({
                        lat: content.graphArr[i].x,
                        lng: content.graphArr[i].y
                    });
                }

                // creates and set the polyline
                const linePath = new google.maps.Polyline({
                    path: coords,
                    geodesic: true,
                    strokeColor: "#FF0000",
                    strokeOpacity: 1.0,
                    strokeWeight: 2
                });

                console.log("BFS path polyline created with points:", coords.length);
                linePath.setMap(map);
                pathPolylineRef.current = linePath;
            } else {
                console.warn("No path data returned from API");
            }
        } catch (error) {
            console.error("Error fetching or rendering BFS path:", error);
        }
    }, [destination, parkingLotWaypoint, destinationName, selectedLocation, clearPathPolyline]);

    // useEffect to render overlay
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        const f3Overlay = overlayP22F3Ref.current;
        const f4Overlay = overlayP22F4Ref.current;

        if (f3Overlay) f3Overlay.setMap(selectedFloor === 'F3' ? map : null);
        if (f4Overlay) f4Overlay.setMap(selectedFloor === 'F4' ? map : null);

        console.log(`Set map for floor: ${selectedFloor}`);


    }, [selectedFloor]);

    // conbined function to update BOTH floor plans and paths... i hope
    const updateMapVisualization = useCallback(() => {
        if (!mapRef.current) return;

        console.log("Updating map visualization");
        loadFloorPlans(mapRef.current);
        renderBFSPath(mapRef.current);
    }, [loadFloorPlans, renderBFSPath]);

    // handles submit button click
    const handleSubmitPathfinding = useCallback(() => {
        if (mapRef.current && selectedDepartment && selectedLocation) {
            // call to clear any existing paths first
            clearPathPolyline();

            // THEN update the visualizations
            updateMapVisualization();
        }
    }, [clearPathPolyline, updateMapVisualization, selectedDepartment, selectedLocation]);

    // on load, load the map lol
    const onLoad = useCallback((map: google.maps.Map) => {
        console.log("Map loaded");
        mapRef.current = map;

        if (destination) {
            map.setCenter(destination);
            map.setZoom(19);
        } else {
            // Default center if no destination is set
            map.setCenter(patriotPlaceParkingLotCoords);
            map.setZoom(16);
        }
    }, [destination]);

    // on unmount, un mount the map and clear the lines
    const onUnmount = useCallback(() => {
        console.log("Map unmounted");
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }
        clearPathPolyline();
        overlayP20Ref.current?.setMap(null);
        overlayP22F3Ref.current?.setMap(null);
        overlayP22F4Ref.current?.setMap(null);
        mapRef.current = null;
    }, [clearPathPolyline]);

    // something something routes to the parking lot after
    const waypoints = useMemo((): google.maps.DirectionsWaypoint[] => {
        if (travelMode === 'DRIVING' && parkingLotWaypoint) {
            return [{ location: parkingLotWaypoint, stopover: true }];
        }
        return [];
    }, [travelMode, parkingLotWaypoint]);

    // doing the actual google maps routing
    const shouldFetchDirections = useCallback(() => {
        if (!startPoint || !destination) return false;
        if (requestInProgressRef.current) return false;

        const lastRequest = lastRequestRef.current;
        if (!lastRequest) return true;

        const currentWaypointsString = JSON.stringify(waypoints);
        const lastWaypointsString = JSON.stringify(lastRequest.waypoints || []);

        return lastRequest.startPoint !== startPoint ||
            lastRequest.travelMode !== travelMode ||
            lastRequest.destination.lat !== destination.lat ||
            lastRequest.destination.lng !== destination.lng ||
            currentWaypointsString !== lastWaypointsString;
    }, [startPoint, destination, travelMode, waypoints]);

    // another useEffect... this time to set the directions for the map routing
    useEffect(() => {
        if (startPoint && destination && shouldFetchDirections()) {
            setDirectionsError(null);
            requestInProgressRef.current = true;

            if (requestTimeoutRef.current) {
                window.clearTimeout(requestTimeoutRef.current);
            }

            requestTimeoutRef.current = window.setTimeout(() => {
                requestInProgressRef.current = false;
            }, 10000);
        }
    }, [startPoint, destination, shouldFetchDirections]);

    // setting locations for the direction mappings
    const directionsCallback = (response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }

        requestInProgressRef.current = false;

        if (status === 'OK' && response) {
            setDirectionsResponse(response);
            setDirectionsError(null);

            if (startPoint && destination) {
                lastRequestRef.current = {
                    startPoint,
                    destination,
                    travelMode,
                    waypoints
                };
            }
        } else {
            console.error(`Error fetching directions ${status}`, response);
            setDirectionsResponse(null);
            switch (status) {
                case google.maps.DirectionsStatus.ZERO_RESULTS:
                    setDirectionsError("Could not find directions for the selected route.");
                    break;
                case google.maps.DirectionsStatus.NOT_FOUND:
                    setDirectionsError("Could not geocode the startPoint or destination address.");
                    break;
                case google.maps.DirectionsStatus.REQUEST_DENIED:
                    setDirectionsError("Directions request was denied. Check API key and permissions.");
                    break;
                case google.maps.DirectionsStatus.OVER_QUERY_LIMIT:
                    setDirectionsError("Application has sent too many requests. Please try again later.");
                    break;
                default:
                    setDirectionsError("An unknown error occurred while fetching directions.");
            }
        }
    };

    // what to do when address submitted
    const handleAddressSubmit = useCallback((address: string) => {
        if (address !== originAddress) {
            // call to clear all existing routes and visualizations when a new address is entered
            //@TODO: i don't think this actually works...
            clearAllRoutes();

            // sets the new address
            setOriginAddress(address);
            setStartPoint(address);
        }
    }, [originAddress, clearAllRoutes]);

    // handles the department selection and change
    const handleDepartmentSelect = useCallback((departmentName: string, locationName: string) => {
        console.log("Department selected:", departmentName, locationName);
        const deptLower = departmentName.toLowerCase();

        // first calls to clear existing visualizations, even tho it DOESN'T WORK PROPERLY @TODO
        clearPathPolyline();
        clearFloorPlanOverlays();

        setSelectedDepartment(deptLower);
        setSelectedLocation(locationName);

        // sets parking lot waypoint for the selected location
        const parkingLot = locationParkingLots[locationName];
        if (parkingLot) {
            setParkingLotWaypoint(parkingLot);
        }

        // finds department entrance
        const entrance = departmentDestinations[deptLower];
        if (entrance) {
            setDestination(entrance);

            // sets destination name for the routing API
            const endpointCode = departmentEndpoints[deptLower] || '';
            setDestinationName(endpointCode);

            // updates map center and zoom when department is selected
            if (mapRef.current) {
                mapRef.current.setCenter(entrance);
                mapRef.current.setZoom(19);
            }

            // set readyToSubmit to true since we now have a department selected
            setReadyToSubmit(true);
        } else {
            // go back to location coordinates if no specific entrance is defined
            const location = locations.find(loc => loc.name === locationName);
            if (location) {
                setDestination(location.coords);
                setDestinationName(departmentName);
                setReadyToSubmit(true);
            }
        }
    }, [clearPathPolyline, clearFloorPlanOverlays]);

    // the actual html of this freaking long file
    return (
        <div className="w-full h-full absolute inset-0">

            {/*gives the error screen thingy */}
            {directionsError && (
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-10 shadow-md">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{directionsError}</span>
                </div>
            )}

            {/*actually loads the map */}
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
                            featureType: 'all',
                            elementType: 'labels',
                            stylers: [{ visibility: 'off' }],
                        },
                    ],
                }}
            >
                {travelMode === 'TRANSIT' && <TransitLayer />}

                {/*this is for the side bar */}
                <div className="absolute top-0 left-0 h-full z-20 flex items-start">
                    {isSidebarOpen && (
                        <div className="w-64 max-h-full overflow-y-auto bg-white/95 backdrop-blur-md shadow-lg flex flex-col items-center p-4 gap-4 pointer-events-auto">
                            <div className="flex gap-2">
                                <button
                                    title="Driving"
                                    onClick={() => setTravelMode('DRIVING')}
                                    className={`p-2 rounded-md border ${travelMode === 'DRIVING' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    <CarIcon />
                                </button>
                                <button
                                    title="Transit"
                                    onClick={() => setTravelMode('TRANSIT')}
                                    className={`p-2 rounded-md border ${travelMode === 'TRANSIT' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                >
                                    <TransitIcon />
                                </button>
                            </div>

                            <div className="w-full">
                                <AddressInputBox onSubmit={handleAddressSubmit} isLoaded={isLoaded}/>
                            </div>

                            <div className="w-full mt-2 space-y-1 border-t pt-2">
                                <p className="text-sm font-medium text-gray-600 px-2">22 Patriot Pl Floors:</p>
                                <div className="flex justify-around gap-1">
                                    <button
                                        onClick={() => setSelectedFloor(prev => prev === 'F1' ? null : 'F1')}
                                        className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F1' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                    >
                                        Floor 1
                                    </button>
                                    <button
                                        onClick={() => setSelectedFloor(prev => prev === 'F3' ? null : 'F3')}
                                        className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F3' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                    >
                                        Floor 3
                                    </button>
                                    <button
                                        onClick={() => setSelectedFloor(prev => prev === 'F4' ? null : 'F4')}
                                        className={`flex-1 text-xs px-2 py-1 rounded border ${selectedFloor === 'F4' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                                    >
                                        Floor 4
                                    </button>
                                </div>
                            </div>

                            <div className="w-full mt-4 space-y-2">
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
                                                                ? 'bg-blue-100'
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
                            </div>

                            {/* Submit button for pathfinding */}
                            {readyToSubmit && (
                                <button
                                    onClick={handleSubmitPathfinding}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition-colors mt-4"
                                >
                                    Show Indoor Pathfinding
                                </button>
                            )}

                            {/* Clear routes button */}
                            {(directionsResponse || pathPolylineRef.current || floorPlanOverlaysRef.current.length > 0) && (
                                <button
                                    onClick={clearAllRoutes}
                                    className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition-colors mt-2"
                                >
                                    Clear All Routes
                                </button>
                            )}
                        </div>
                    )}

                    <button
                        onClick={() => setIsSidebarOpen(prev => !prev)}
                        className="bg-white shadow-md rounded-r-md px-2 py-2 hover:bg-gray-100 transition-all mt-4 z-30"
                    >
                        {isSidebarOpen ? '❮' : '❯'}
                    </button>
                </div>

                {startPoint && destination && shouldFetchDirections() && (
                    <DirectionsService
                        options={{
                            destination: destination,
                            origin: startPoint,
                            travelMode: travelMode as google.maps.TravelMode,
                            waypoints: waypoints,
                            optimizeWaypoints: travelMode === 'DRIVING',
                        }}
                        callback={directionsCallback}
                    />
                )}

                {directionsResponse && startPoint && destination && (
                    <DirectionsRenderer
                        directions={directionsResponse}
                        options={directionsRendererOptions}
                    />
                )}
            </GoogleMap>
        </div>
    );
};

export default DirectingMap;