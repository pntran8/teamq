import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
    GoogleMap,
    DirectionsService,
    TransitLayer,
    GroundOverlay
} from '@react-google-maps/api';
import AddressInputBox from "./AddressInputBox.tsx";
import RotatedOverlay from './RotatedOverlay.ts';
type TravelMode = "DRIVING" | "TRANSIT";
import { useNavigate } from 'react-router-dom';
import type { LatLngLiteral } from 'google.maps';
import { GiAnticlockwiseRotation, GiClockwiseRotation } from 'react-icons/gi';

import {
    patriotPlaceParkingLotCoords,
    chestnutHillParkingLotCoords,
    mainCampParkingLotCoords,
    departmentDestinations,
    departmentEndpoints,
    departmentStartpoints,
    locationParkingLots,
    locations,
    departmentLocations
} from './LocationData.ts'

import { CarIcon } from './CarIcon.tsx';
import { TransitIcon } from './TransitIcon.tsx';
import { createRotatedOverlayClass } from "./RotatedOverlay";
import ContactUsHeading from './contact_us_heading.tsx';

import {useAdminState} from "./IsAdmin.ts";
import EditMap from "./EditMap.tsx";
import {useSpeech} from "./SpeechContext";
import HandMotion from "./HandMotion.tsx";
import {Video} from "lucide-react";

function stripHtml(html: string): string {
    return html.replace(/<[^>]+>/g, '');
}

const DirectingMap: React.FC<{ isLoaded: boolean }> = ({ isLoaded }) => {
    const RotatedOverlay = createRotatedOverlayClass();
    const navigate = useNavigate();
    const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
    const [directionsError, setDirectionsError] = useState<string | null>(null);
    const [travelMode, setTravelMode] = useState<TravelMode>("DRIVING");
    const [routesCleared, setRoutesCleared] = useState<boolean>(true);
    const mapRef = useRef<google.maps.Map | null>(null);
    const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
    const lastRequestRef = useRef<{startPoint: string | null, destination: google.maps.LatLngLiteral, travelMode: TravelMode, waypoints?: google.maps.DirectionsWaypoint[]} | null>(null);
    const requestInProgressRef = useRef<boolean>(false);
    const requestTimeoutRef = useRef<number | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [expandedLocations, setExpandedLocations] = useState<string[]>([]);
    const [startPoint, setStartPoint] = useState<string | LatLngLiteral | null>(null);
    const [originAddress, setOriginAddress] = useState<string | null>(null);
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
    const [destination, setDestination] = useState<google.maps.LatLngLiteral | null>(null);
    const [parkingLotWaypoint, setParkingLotWaypoint] = useState<google.maps.LatLngLiteral | null>(null);
    const [destinationName, setDestinationName] = useState<string>('');
    const isAdmin = useAdminState();
    const [indoorAlgorithm, setIndoorAlgorithm] = useState<'BFS' | 'DFS'>('BFS');
    const [showSettings, setShowSettings] = useState(false);
    const [showDirectionsSidebar, setShowDirectionsSidebar] = useState(true);
    const [indoorDirections, setIndoorDirections] = useState<string[]>([]);
    const { transcript } = useSpeech();
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [currentOutdoorStepIndex, setCurrentOutdoorStepIndex] = useState<number>(-1);
    const [currentIndoorStepIndex, setCurrentIndoorStepIndex] = useState<number>(-1);
    const [selectedRouteIndex, setSelectedRouteIndex] = useState<number>(0);
    const [ttsIsSpeaking, setTtsIsSpeaking] = useState<boolean>(false);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
    const [showLabels, setShowLabels] = useState<boolean>(true);
    const [showFullAddress, setShowFullAddress] = useState<boolean>(false);
    const [currentLocationCoords, setCurrentLocationCoords] = useState<google.maps.LatLngLiteral | null>(null);
    // for switching between floors for phlebotomy or wards at 22 patriot place
    const [selectedFloor, setSelectedFloor] = useState<number>(1);
    const [needFloors, setNeedFloors] = useState<boolean>(false);
    const [actualRot, setRotation] = useState(0);

    const boundsP20 = new window.google.maps.LatLngBounds(
        { lat: 42.09245212439786, lng: -71.26662358280322 }, //south, west => west inc = more left
        { lat: 42.09310400000000, lng: -71.26548900000000 } //north, east => east inc = more left
    );

    // added this:
    const boundsP22F1 = new window.google.maps.LatLngBounds(
        { lat: 42.09214300888186, lng: -71.26748324982132 }, //south, west => west inc = more left
        { lat: 42.09314538922885, lng: -71.26632540998219 } //north, east => east inc = more left
    );

    const boundsP22F3 = new window.google.maps.LatLngBounds(
        { lat: 42.09221457819484, lng: -71.26746288493532 }, //south, west => west inc = more left
        { lat: 42.09307492721580, lng: -71.26648265374571 } //north, east => east inc = more left
    );

    const boundsP22F4 = new window.google.maps.LatLngBounds(
        { lat: 42.09221457819484, lng: -71.26746288493532 }, //south, west => west inc = more left
        { lat: 42.09307492721580, lng: -71.26648265374571 } //north, east => east inc = more left
    );

    const boundsC1 = new window.google.maps.LatLngBounds(
        { lat: 42.32562946950591, lng: -71.15021988935038 }, //south, west => west inc = more left
        { lat: 42.32630200929424, lng: -71.14908894557641 } //north, east => east inc = more left
    );

    const boundsF1 = new window.google.maps.LatLngBounds(
        { lat: 42.30062012738529 , lng: -71.12944155090007 }, //south, west => west inc = more left
        { lat: 42.30240356138956, lng: -71.12718738940112 } //north, east => east inc = more left
    );

    const boundsB1 = new window.google.maps.LatLngBounds(
        { lat: 42.30151760769517, lng: -71.12730894137488 }, //south, west => west inc = more left
        { lat: 42.30199407151308, lng: -71.12660992286197 } //north, east => east inc = more left
    );

    const boundsBM1 = new window.google.maps.LatLngBounds(
        { lat: 42.33411768441741, lng: -71.10961885718813 }, //south, west => west inc = more left
        { lat: 42.33696239771842, lng: -71.10374488787783 } //north, east => east inc = more left
    );

    const overlayP20Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayP22F1Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayP22F3Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayP22F4Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayC1Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayF1Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayB1Ref = useRef<google.maps.GroundOverlay | null>(null);
    const overlayBM1Ref = useRef<google.maps.GroundOverlay | null>(null);

    useEffect(() => {
        overlayP20Ref.current = new google.maps.GroundOverlay(
            "/20-Patriot-Place-Floor1.png",
            boundsP20
        );
        overlayP22F1Ref.current = new google.maps.GroundOverlay(
            "/22-Patriot-Place-Floor1.png",
            boundsP22F1
        );
        overlayP22F3Ref.current = new google.maps.GroundOverlay(
            "/22-Patriot-Place-Floor3.png",
            boundsP22F3
        );
        overlayP22F4Ref.current = new google.maps.GroundOverlay(
            "/22-Patriot-Place-Floor4.png",
            boundsP22F4
        );
        overlayC1Ref.current = new google.maps.GroundOverlay(
            "/Chestnut-Revised.png",
            boundsC1
        );
        overlayF1Ref.current = new google.maps.GroundOverlay(
            "/Revised_Faulkner_Parking_Lots.png",
            boundsF1
        );
        overlayB1Ref.current = new google.maps.GroundOverlay(
            "/BelkinLab.png",
            boundsB1
        );
        overlayBM1Ref.current = new google.maps.GroundOverlay(
            "/Brighams-Main.png",
            boundsBM1
        );

        return () => {
            overlayP20Ref.current?.setMap(null);
            overlayP22F1Ref.current?.setMap(null);
            overlayP22F3Ref.current?.setMap(null);
            overlayP22F4Ref.current?.setMap(null);
            overlayC1Ref.current?.setMap(null);
            overlayF1Ref.current?.setMap(null);
            overlayB1Ref.current?.setMap(null);
            overlayBM1Ref.current?.setMap(null);
        };
    }, []);

    useEffect(() => {
        if (mapRef.current && typeof mapRef.current.setHeading === 'function') {
            mapRef.current.setHeading(actualRot);
        }
    }, [actualRot, mapRef]);

    function rotateClockwise(mapRef, degrees = 20) {
        if (!mapRef) return;
        const currentHeading = mapRef.getHeading() || 0;
        const newHeading = currentHeading - degrees;
        setRotation(newHeading);
    }

    function rotateCounterclockwise(mapRef, degrees = 20) {
        if (!mapRef) return;
        const currentHeading = mapRef.getHeading() || 0;
        const newHeading = currentHeading + degrees;
        setRotation(newHeading);
    }

    // new state to track if we're ready to submit path finding
    const [readyToSubmit, setReadyToSubmit] = useState<boolean>(false);

    // references for overlays and paths
    const pathPolylineRef = useRef<google.maps.Polyline | null>(null);
    const floorPlanOverlaysRef = useRef<GroundOverlay[]>([]);

    useEffect(() => {
        floorPlanOverlaysRef.current = [
            overlayP20Ref,
            overlayP22F1Ref,
            overlayP22F3Ref,
            overlayP22F4Ref,
            overlayC1Ref,
            overlayF1Ref,
            overlayB1Ref,
            overlayBM1Ref
        ];
    }, []);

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

    // clear existing floor plan overlays
    const clearFloorPlanOverlays = useCallback(() => {
        const overlays = [
            overlayP20Ref,
            // added this:
            overlayP22F1Ref,
            overlayP22F3Ref,
            overlayP22F4Ref,
            overlayC1Ref,
            overlayF1Ref,
            overlayB1Ref,
            overlayBM1Ref
        ];

        console.log("attempting to clear overlays:", overlays);

        overlays.forEach((overlay, i) => {
            if (overlay) {
                console.log(`Clearing overlay ${i}`);
                overlay.current?.setMap(null);
            } else {
                console.warn(`Overlay ${i} is undefined`);
            }
        });
    }, []);

    const clearAllRoutes = useCallback(() => {
        console.log("Clearing all routes...");
        if (directionsRendererRef.current) {
            console.log("Clearing DirectionsRenderer");
            directionsRendererRef.current.setMap(null);
            directionsRendererRef.current = null;
        }

        clearPathPolyline();
        clearFloorPlanOverlays();
        setDirectionsResponse(null);
        setIndoorDirections([]);
        setStartPoint(null);
        setDestination(null);
        setSelectedDepartment('');
        setSelectedLocation(null);
        setSelectedFloor(1);
        setNeedFloors(false);
        setParkingLotWaypoint(null);
        setDestinationName('');
        setOriginAddress(null);
        lastRequestRef.current = null;
        setRoutesCleared(true);
        setReadyToSubmit(false);

        console.log("Routes cleared.");

    }, [clearPathPolyline, clearFloorPlanOverlays]);

    // function: load floor plan overlays
    // AHHHHHHHHHH
    const loadFloorPlans = useCallback((map: google.maps.Map) => {
        // clears existing overlays first
        clearFloorPlanOverlays();

        console.log("Loading floor plans for:", selectedLocation, selectedDepartment);
        // switch floors based on what department is selected using departmentLocations to figure out
        // the building and the floor to show
        switch (departmentLocations[selectedDepartment.toLowerCase()][0]) {
            case "20P":
                overlayP20Ref.current?.setMap(mapRef.current);
                break;
            case "22P":
                // added this:
                overlayP22F1Ref.current?.setMap(mapRef.current);
                if (selectedFloor === 1) {
                    overlayP22F1Ref.current?.setMap(map);
                }
                else if (selectedFloor === 3) {
                    overlayP22F3Ref.current?.setMap(map);
                }
                else if (selectedFloor === 4) {
                    overlayP22F4Ref.current?.setMap(map);
                }
                else {
                    console.log("22 patriot selected floor does not have values 1, 3, or 4");
                    overlayP22F1Ref.current?.setMap(map);
                }
                break;
            case "CH":
                overlayC1Ref.current?.setMap(mapRef.current);
                break;
            case "FK":
                overlayF1Ref.current?.setMap(mapRef.current);
                break;
            case "BL":
                overlayB1Ref.current?.setMap(mapRef.current);
                break;
            case "BM":
                console.log("BM");
                overlayBM1Ref.current?.setMap(mapRef.current);
                break;
            default:
                console.log("Can't find associated building/floor :(");
                break;
        }
    }, [selectedDepartment, clearFloorPlanOverlays, selectedFloor]);

    // update map visualization when selectedFloor changes
    useEffect(() => {
        if (needFloors && selectedDepartment && selectedFloor && mapRef.current) {
            clearPathPolyline();
            clearFloorPlanOverlays();
            updateMapVisualization();
        }
    }, [needFloors, selectedFloor, selectedDepartment]);

    // function: render indoor path (BFS or DFS)
    const renderIndoorPath = useCallback(async (map: google.maps.Map) => {
        let pathStart = departmentStartpoints[selectedDepartment.toLowerCase()];
        let pathEnd = departmentEndpoints[selectedDepartment.toLowerCase()];
        let floor = departmentLocations[selectedDepartment.toLowerCase()][1];

        if (!destination || !destinationName) {
            console.log(`Missing data for ${indoorAlgorithm} path rendering`);
            return;
        }

        map.setCenter(destination);
        map.setZoom(19);

        clearPathPolyline();
        console.log(`Rendering ${indoorAlgorithm} path with data:`, {
            parkingLotWaypoint,
            destination,
            destinationName
        });

        // sets correct start and end nodes and floor for pathfinding if floor 1 is selected for phlebotomy or wards
        if (needFloors) {
            if (selectedFloor === 3) {
                pathStart = "LP301";
                pathEnd = "LP304";
                floor = 3;
            }
            else if (selectedFloor === 4) {
                pathStart = "LP401";
                pathEnd = "LP404";
                floor = 4;
            }
        }

        try {
            const rawResponse = await fetch('http://localhost:3001/api/mapping', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    returnType: "graphNodes",
                    startName: pathStart,
                    destName: pathEnd,
                    building: departmentLocations[selectedDepartment.toLowerCase()][0],
                    floor: floor,
                    algorithm: indoorAlgorithm
                })
            });

            if (!rawResponse.ok) {
                throw new Error(`API returned ${rawResponse.status}`);
            }

            const content = await rawResponse.json();
            console.log(`API response for ${indoorAlgorithm} path:`, content);
            setIndoorDirections(content.directions || []);

            const coords = [];
            const distances = [];
            const directions = content.directions;

            if (content && content.graphArr && content.graphArr.length > 0) {
                for (let i = 0; i < content.graphArr.length; i++) {
                    coords.push({
                        lat: content.graphArr[i].x,
                        lng: content.graphArr[i].y
                    });
                }

                for (let i = 0; i < coords.length - 1; i++) {
                    const distance = google.maps.geometry.spherical.computeDistanceBetween(coords[i], coords[i + 1]);
                    const roundedDistance = Math.round(distance);
                    distances.push(roundedDistance);

                    directions[i] += ` for ${roundedDistance}m`;
                }

                directions.pop();

                console.log(directions);

                console.log("Set of coordinates" + coords);

                clearPathPolyline();

                // create the indoor pathfinding line
                const linePath = new google.maps.Polyline({
                    path: coords,
                    geodesic: true,
                    icons: [],
                    strokeColor: "#6d9396",
                    strokeOpacity: 1.0,
                    strokeWeight: 6
                });

                console.log(`${indoorAlgorithm} path polyline created with points:`, coords.length);
                linePath.setMap(map);
                pathPolylineRef.current = linePath;

                // start playing the animation for the arrows
                animateArrow(linePath);

                // stores current arrows
                let latestIcons: google.maps.IconSequence[] = [];

                function animateArrow(line: google.maps.Polyline) {
                    let count = 0;

                    // calculate how many arrows are needed based on length of the line
                    const lineLength = google.maps.geometry.spherical.computeLength(line.getPath());
                    const spacing = 5;
                    const arrowCount = Math.floor(lineLength / spacing);

                    // calculate animation speed based on length of the line
                    const metersPerSecond = 15;
                    const tickInterval = 9; // in milliseconds
                    const ticksPerSecond = 1000 / tickInterval;
                    const metersPerTick = metersPerSecond / ticksPerSecond;
                    const animationSpeed = (metersPerTick / lineLength) * 100;

                    window.setInterval(() => {
                        count = (count + animationSpeed) % 200;
                        latestIcons = [];

                        // add arrowCount number of arrows to the line
                        for (let i = 0; i < arrowCount; i++) {
                            latestIcons.push({
                                icon: {
                                    path: google.maps.SymbolPath.FORWARD_OPEN_ARROW,
                                    scale: 1.5,
                                    strokeColor: "#FFFFFF"
                                },
                                offset: ((count / 2 + ((100 / arrowCount) * i)) % 100) + "%"
                            });
                        }

                        // only show arrows if zoom is high enough
                        const zoomLevel = map.getZoom();
                        if (zoomLevel >= 17.5) {
                            line.set("icons", latestIcons);
                        } else {
                            line.set("icons", []);
                        }
                    }, tickInterval);
                }
            } else {
                console.warn("No path data returned from API");
            }
        } catch (error) {
            console.error(`Error fetching or rendering ${indoorAlgorithm} path:`, error);
            setIndoorDirections([]);
        }
    }, [destination, parkingLotWaypoint, destinationName, selectedLocation, clearPathPolyline, indoorAlgorithm, selectedDepartment, needFloors, selectedFloor]);

    // combined function to update BOTH floor plans and paths... i hope
    const updateMapVisualization = useCallback(() => {
        if (!mapRef.current) {
            console.log("there's no current map");
            return
        };
        console.log("Updating map visualization");
        loadFloorPlans(mapRef.current);
        renderIndoorPath(mapRef.current);
    }, [loadFloorPlans, renderIndoorPath]);

    const handleSubmitPathfinding = useCallback(() => {
        console.log("show indoor pathfinding clicked");
        if (mapRef.current && selectedDepartment && selectedLocation) {
            // call to clear any existing paths first
            clearPathPolyline();
            clearFloorPlanOverlays();

            // THEN update the visualizations
            mapRef.current.setMapTypeId("340d16a36d81c15f");
            updateMapVisualization();

            // set true for floors
            if(selectedDepartment.toLowerCase() === "phlebotomy" || selectedDepartment.toLowerCase() === "wards"){
                setNeedFloors(true);
            } else {
                setNeedFloors(false);
            }
        }
    }, [clearPathPolyline, updateMapVisualization, selectedDepartment, selectedLocation, clearFloorPlanOverlays]);

    // on load, load the map lol
    const onLoad = useCallback((map: google.maps.Map) => {
        console.log("Map loaded");
        mapRef.current = map;

        if (destination) {
            map.setCenter(destination);
            map.setZoom(17);
        } else {
            // Default center if no destination is set
            map.setCenter(patriotPlaceParkingLotCoords);
            map.setZoom(16);
        }
    }, [destination]);

    const infoWindow = new google.maps.InfoWindow();

    // on unmount, un mount the map and clear the lines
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

        clearPathPolyline();

        overlayP20Ref.current?.setMap(null);
        overlayP22F3Ref.current?.setMap(null);
        overlayP22F4Ref.current?.setMap(null);
        overlayC1Ref.current?.setMap(null);

        mapRef.current = null;
    }, [clearPathPolyline]);

    const waypoints = useMemo((): google.maps.DirectionsWaypoint[] => {
        if (travelMode === 'DRIVING' && parkingLotWaypoint) {
            return [{ location: parkingLotWaypoint, stopover: true }];
        }
        return [];
    }, [travelMode, parkingLotWaypoint]);

    const shouldFetchDirections = useCallback(() => {
        if (!startPoint || !destination) return false;
        if (requestInProgressRef.current) return false;
        if (routesCleared) {
            console.log("shouldFetchDirections: Aborting fetch because routesCleared=true");
            return false;
        }

        const lastRequest = lastRequestRef.current;
        const currentWaypointsString = JSON.stringify(waypoints);
        const lastWaypointsString = JSON.stringify(lastRequest?.waypoints || []);

        const startPointString = typeof startPoint === 'string' ? startPoint : JSON.stringify(startPoint);
        const lastStartPointString = typeof lastRequest?.startPoint === 'string' ? lastRequest?.startPoint : JSON.stringify(lastRequest?.startPoint);

        const sameDestination =
            lastRequestRef.current &&
            lastRequestRef.current.destination.lat === destination.lat &&
            lastRequestRef.current.destination.lng === destination.lng &&
            lastRequestRef.current.travelMode === travelMode &&
            lastStartPointString === startPointString &&
            JSON.stringify(lastRequestRef.current.waypoints || []) === JSON.stringify(waypoints);

        if (sameDestination) {
            console.log("Same destination clicked, skipping clear");
            return;
        }

        const needsFetch = !lastRequest ||
            lastRequest.travelMode !== travelMode ||
            lastRequest.destination.lat !== destination.lat ||
            lastRequest.destination.lng !== destination.lng ||
            lastStartPointString !== startPointString ||
            currentWaypointsString !== lastWaypointsString;

        console.log(`shouldFetchDirections: Needs fetch? ${needsFetch}`);
        return needsFetch;
    }, [startPoint, destination, travelMode, waypoints, routesCleared]);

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
            if (directionsRendererRef.current) {
                directionsRendererRef.current.setMap(null);
                directionsRendererRef.current = null;
            }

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

            if (directionsRendererRef.current) {
                directionsRendererRef.current.setMap(null);
                directionsRendererRef.current = null;
            }

            setDirectionsResponse(null);
            clearFloorPlanOverlays();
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

    const handleOriginAddressChange = useCallback((newAddress: string) => {
        setOriginAddress(newAddress);
    }, []);

    /**
     * Handles address submission. If 'Current Location' and showFullAddress is off, use LatLngLiteral for startPoint.
     * @param {string} currentAddressValue
     */
    const handleAddressSubmit = useCallback((currentAddressValue: string) => {
        console.log("--- handleAddressSubmit Start ---");
        console.log("Current address value:", currentAddressValue);
        console.log("Current startPoint state:", startPoint);
        console.log("Current destination state:", destination);
        const trimmedAddress = currentAddressValue?.trim();

        if (!trimmedAddress) {
            console.log("Address empty, doing nothing.");
            console.log("--- handleAddressSubmit End ---");
            return;
        }

        if (trimmedAddress === 'Current Location' && currentLocationCoords) {
            setStartPoint(currentLocationCoords);
            setOriginAddress('Current Location');
        } else if (
            (typeof startPoint === 'string' && trimmedAddress === startPoint) ||
            (typeof startPoint === 'object' && trimmedAddress === 'Current Location')
        ) {
            console.log("Start point already set to this address. No change.");
            console.log("--- handleAddressSubmit End ---");
            return;
        } else {
            setStartPoint(trimmedAddress);
            setOriginAddress(trimmedAddress);
        }

        if (directionsRendererRef.current) {
            console.log("Clearing previous DirectionsRenderer instance from map.");
            directionsRendererRef.current.setMap(null);
        }
        setDirectionsResponse(null);
        setRoutesCleared(true);

        if (destination) {
            if (trimmedAddress === 'Current Location' && currentLocationCoords) {
                const startLatLng = currentLocationCoords;
                const directionBounds = new google.maps.LatLngBounds();
                directionBounds.extend(startLatLng);
                directionBounds.extend(destination);
                mapRef.current?.fitBounds(directionBounds);
                mapRef.current?.setZoom();
                setRoutesCleared(false);
            } else {
                const geocoder = new google.maps.Geocoder();
                geocoder.geocode({ address: trimmedAddress }, (results, status) => {
                    if (status === "OK" && results[0]) {
                        const startLatLng = results[0].geometry.location;
                        const directionBounds = new google.maps.LatLngBounds();
                        directionBounds.extend(startLatLng);
                        directionBounds.extend(destination);
                        mapRef.current?.fitBounds(directionBounds);
                        mapRef.current?.setZoom();
                        setRoutesCleared(false);
                    } else {
                        console.error("Geocoding failed for startPoint:", status);
                    }
                });
                setRoutesCleared(false);
            }
        } else {
            console.log("No destination selected yet. routesCleared=true. Fetching disabled.");
        }
    }, [startPoint, destination, currentLocationCoords]);


    const handleDepartmentSelect = useCallback((departmentName: string, locationName: string) => {
        console.log("Department selected:", departmentName, locationName);
        const deptLower = departmentName.toLowerCase();
        console.log("Department Node: ", departmentStartpoints[deptLower]);
        console.log("End Node: ", departmentEndpoints[deptLower]);
        console.log("Building: ", departmentLocations[deptLower][0]);
        console.log("Floor: ", departmentLocations[deptLower][1]);

        const newDe = departmentDestinations[deptLower];
        const selectedCoords = departmentDestinations[selectedDepartment];

        // If the new destination is the same as the one currently selected
        const sameDestinationCoords =
            selectedCoords &&
            newDe &&
            selectedCoords.lat === newDe.lat &&
            selectedCoords.lng === newDe.lng;

        if (!sameDestinationCoords && locationName != selectedLocation) {
            console.log("Same destination coordinates and location selected, skipping clear.");
            setDirectionsResponse(null);
            setDestination(null);
            setParkingLotWaypoint(null);
            setDestinationName('');
            setSelectedDepartment('');
            setSelectedLocation(null);
            setRoutesCleared(true);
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
        const newParkingLot = locationParkingLots[locationName];

        // new constants
        console.log("selected department?? ", selectedDepartment);
        const newStartpointCode = departmentStartpoints[deptLower] || '';
        const newEndpointCode = departmentEndpoints[deptLower] || '';
        const newDepartmentBuilding = departmentLocations[deptLower][0] || undefined;
        const newDepartmentFloor = departmentLocations[deptLower][1] || undefined;

        if (newDestination) {
            console.log("[[[[[[ new dest: ", newDestination);
            setDestination(newDestination);
            setDestinationName(newEndpointCode);
            setSelectedDepartment(deptLower);
            setSelectedLocation(locationName);
            if(newParkingLot) setParkingLotWaypoint(newParkingLot);

            console.log("Destination set:", newDestination, "Endpoint:", newEndpointCode);
            if (mapRef.current) {
                //mapRef.current.setCenter(newDestination);
                //mapRef.current.setZoom(19);
            }
            setReadyToSubmit(true);

            if (startPoint) {
                console.log("Start point exists, allowing route fetch new destination.");
                setRoutesCleared(false);
            } else {
                console.log("Start point not set yet, route fetching disabled.");
            }
        } else {
            const location = locations.find(loc => loc.name === locationName);
            if (location) {
               setDestination(location.coords);
               setDestinationName(departmentName);
               setSelectedDepartment(deptLower);
               setSelectedLocation(locationName);
               if(newParkingLot) setParkingLotWaypoint(newParkingLot);
                console.log("Destination set (location fallback):", location.coords);
                setReadyToSubmit(true);
                if (startPoint) {
                     console.log("Start point exists, allowing route fetch for new destination (fallback).");
                     setRoutesCleared(false);
                } else {
                   console.log("Start point not set yet, route fetching remains disabled (fallback).");
               }
            }
        }
    }, [selectedDepartment, selectedLocation, startPoint]);

    //console.log(`Rendering DirectingMap. State: startPoint=${startPoint}, destination=${destination?.lat}, routesCleared=${routesCleared}, directionsResponse exists? ${!!directionsResponse}`);

    // On mount, loaddefault from localStorage
    useEffect(() => {
        const savedAlgo = localStorage.getItem('defaultIndoorAlgorithm');
        if (savedAlgo && ['BFS','DFS','DIJKSTRA','ASTAR'].includes(savedAlgo)) {
            setIndoorAlgorithm(savedAlgo as any);
        }
        const savedMapType = localStorage.getItem('defaultMapType');
        if (savedMapType && ['roadmap', 'satellite'].includes(savedMapType)) {
            setMapTypeId(savedMapType as 'roadmap' | 'satellite');
        }
        const savedShowLabels = localStorage.getItem('defaultShowLabels');
        if (savedShowLabels !== null) {
            setShowLabels(savedShowLabels === 'true');
        }
        const savedShowFullAddress = localStorage.getItem('defaultShowFullAddress');
        if (savedShowFullAddress !== null) {
            setShowFullAddress(savedShowFullAddress === 'true');
        }
    }, []);

    // user save settings
    const handleSaveSettings = () => {
        localStorage.setItem('defaultIndoorAlgorithm', indoorAlgorithm);
        localStorage.setItem('defaultMapType', mapTypeId);
        localStorage.setItem('defaultShowLabels', String(showLabels));
        localStorage.setItem('defaultShowFullAddress', String(showFullAddress));
        localStorage.setItem('restartTTSOnVolumeChange', String(restartTTSOnVolumeChange));
        setShowSettings(false);
    };

    function getTextDirections(directionsResponse: google.maps.DirectionsResult | null): string[] {
        if (!directionsResponse || !directionsResponse.routes.length) return [];
        const steps = directionsResponse.routes[0].legs[0]?.steps || [];
        return steps.map(step => step.instructions);
    }

    /**
     * Volume for text-to-speech (0.0 = mute, 1.0 = max).
     * @type {number}
     */
    const [ttsVolume, setTtsVolume] = useState<number>(() => {
        const saved = localStorage.getItem('ttsVolume');
        return saved ? parseFloat(saved) : 1.0;
    });

    /**
     * Whether changing TTS volume mid-speech should restart the current step at the new volume.
     * @type {boolean}
    */
    const [restartTTSOnVolumeChange, setRestartTTSOnVolumeChange] = useState<boolean>(() => {
        const saved = localStorage.getItem('restartTTSOnVolumeChange');
        return saved ? saved === 'true' : false;
    });

    const speakText = useCallback((text: string, onEndCallback?: () => void) => {
        if (!('speechSynthesis' in window) || !text) return;

        window.speechSynthesis.cancel();

        const plainText = stripHtml(text);
        const utterance = new window.SpeechSynthesisUtterance(plainText);
        utterance.volume = ttsVolume;
        utteranceRef.current = utterance;

        utterance.onstart = () => {
            setTtsIsSpeaking(true);
        };

        utterance.onend = () => {
            setTtsIsSpeaking(false);
            utteranceRef.current = null;
            onEndCallback?.();
        };

        utterance.onerror = (event) => {
            console.error("Speech synthesis error:", event);
            setTtsIsSpeaking(false);
            utteranceRef.current = null;
        };

        window.speechSynthesis.speak(utterance);
    }, [ttsVolume]);

    const stopSpeaking = useCallback(() => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setTtsIsSpeaking(false);
            utteranceRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (!showDirectionsSidebar) {
            stopSpeaking();
        }
    }, [showDirectionsSidebar, stopSpeaking]);

    const outdoorSteps = useMemo(() => getTextDirections(directionsResponse), [directionsResponse]);

    const handleOutdoorStepNavigation = useCallback((direction: 'next' | 'prev') => {
        const currentSteps = outdoorSteps;
        if (!currentSteps.length) return;

        let nextIndex = currentOutdoorStepIndex;
        if (direction === 'next') {
            nextIndex = Math.min(currentOutdoorStepIndex + 1, currentSteps.length - 1);
        } else if (direction === 'prev') {
            nextIndex = Math.max(currentOutdoorStepIndex - 1, 0);
        }

        if (nextIndex !== currentOutdoorStepIndex || !ttsIsSpeaking) {
            setCurrentOutdoorStepIndex(nextIndex);
            speakText(currentSteps[nextIndex]);
        }
    }, [outdoorSteps, currentOutdoorStepIndex, speakText, ttsIsSpeaking]);

    const handleIndoorStepNavigation = useCallback((direction: 'next' | 'prev') => {
        const currentSteps = indoorDirections;
        if (!currentSteps.length) return;

        let nextIndex = currentIndoorStepIndex;
        if (direction === 'next') {
            nextIndex = Math.min(currentIndoorStepIndex + 1, currentSteps.length - 1);
        } else if (direction === 'prev') {
            nextIndex = Math.max(currentIndoorStepIndex - 1, 0);
        }

        if (nextIndex !== currentIndoorStepIndex || !ttsIsSpeaking) {
            setCurrentIndoorStepIndex(nextIndex);
            speakText(currentSteps[nextIndex]);
        }
    }, [indoorDirections, currentIndoorStepIndex, speakText, ttsIsSpeaking]);

    useEffect(() => {
        setCurrentOutdoorStepIndex(outdoorSteps.length > 0 ? 0 : -1);
    }, [outdoorSteps]);

    useEffect(() => {
        setCurrentIndoorStepIndex(indoorDirections.length > 0 ? 0 : -1);
    }, [indoorDirections]);

    // for testing for now. PLEASE CHANGE LATER. THis looks ass
    const SpeakerIcon = () => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="9" width="4" height="6" rx="1" fill="#669295"/>
            <path d="M7 9L13 5V19L7 15V9Z" fill="#9EC3C0"/>
            <path d="M16 8C17.6569 9.65685 17.6569 12.3431 16 14" stroke="#669295" strokeWidth="2" strokeLinecap="round"/>
            <path d="M18.5 5.5C21.5376 8.53757 21.5376 13.4624 18.5 16.5" stroke="#669295" strokeWidth="2" strokeLinecap="round"/>
        </svg>
    );

    // for testing for now. PLEASE CHANGE LATER. THis looks ass
    const PlayIcon = () => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="6,4 20,12 6,20" fill="#669295" />
        </svg>
    );

    // for testing for now. PLEASE CHANGE LATER. THis looks ass
    const PauseIcon = () => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="5" width="4" height="14" rx="1" fill="#669295"/>
            <rect x="14" y="5" width="4" height="14" rx="1" fill="#669295"/>
        </svg>
    );

    useEffect(() => {
        if (directionsResponse && startPoint && destination) {
            setShowDirectionsSidebar(true);
        }
    }, [directionsResponse, startPoint, destination]);

    useEffect(() => {
        if (!showDirectionsSidebar) {
            window.speechSynthesis?.cancel();
        }
    }, [showDirectionsSidebar]);

    const [activeLocation, setActiveLocation] = useState<string | null>(null);

    const handleVoiceCommand = (transcript: string) => {
        const normalized = transcript.toLowerCase().trim();

        // Check for "open <location>" and set it as active
        locations.forEach(location => {
            const locationName = location.name.toLowerCase();

            if (normalized.includes(`open ${locationName}`)) {
                setExpandedLocations([location.name]);
                setActiveLocation(location.name);
            }
        });

        // If "select <department>" is said, apply it to the active location
        if (activeLocation) {
            const active = locations.find(loc => loc.name === activeLocation);
            if (active) {
                active.departments.forEach(dept => {
                    const deptLower = dept.toLowerCase();
                    if (normalized.includes(`select ${deptLower}`)) {
                        handleDepartmentSelect(dept, activeLocation);
                    }
                });
            }
        }
    };

    const [pathfindingTriggered, setPathfindingTriggered] = useState(false);
    const [ttsTriggered, setTtsTriggered] = useState(false);

    // handle voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase().trim();
        console.log("Processing voice command:", normalized);

        // get department and location
        if (normalized.includes("chestnut") || normalized.includes("patriot") || normalized.includes("faulkner") || normalized.includes("main campus") || normalized.includes("select") || normalized.includes("department")) {
            handleVoiceCommand(transcript);
        }

        if ((normalized.includes("find route") || normalized.includes("get directions") || normalized.includes("indoor")) && !pathfindingTriggered) {
            setPathfindingTriggered(true);
            handleSubmitPathfinding();
        }

        // reset flag when user says something else
        if (!normalized.includes("find route") && !normalized.includes("get directions") && !normalized.includes("indoor")) {
            setPathfindingTriggered(false);
        }

        // submit location route
        if (normalized.includes("submit")) {
            handleAddressSubmit(originAddress);
        }

        // close the menu on the left
        if (normalized.includes("close menu")) {
            setIsSidebarOpen(false);
        } else if (normalized.includes("open menu")) {
            setIsSidebarOpen(true);
        }

        // clear all routes
        if (normalized.includes("clear route") || normalized.includes("wipe map") || normalized.includes("clean")) {
            clearAllRoutes();
        }

        // close the directions menu
        if (normalized.includes("close direction")) {
            setShowDirectionsSidebar(false);
        } else if (normalized.includes("open direction")) {
            setShowDirectionsSidebar(true);
        }

        if (normalized.includes("car")) {
            setTravelMode('DRIVING');
        } else if (normalized.includes("bus")) {
            setTravelMode('TRANSIT');
        }

        /*if ((normalized.includes("pause") || normalized.includes("stop playing") || normalized.includes("play")) && !ttsTriggered) {
            setTtsTriggered(true);
        }
        if (!normalized.includes("pause") && !normalized.includes("play")) {
            setTtsTriggered(false);
        }*/
        if(normalized.includes("next step")) {
            handleOutdoorStepNavigation("next");
        }
        if(normalized.includes("previous step")) {
            handleOutdoorStepNavigation("prev");
        }

        if (normalized.includes("open") && normalized.includes("video")) {
            setIsVideoOpen(true);
        } else if (normalized.includes("close") && normalized.includes("video")) {
            setIsVideoOpen(false);
        }

        if (normalized.includes("open") && (normalized.includes("setting") || normalized.includes("settings"))) {
            setShowSettings(true);
        }
        if (normalized.includes("close") && (normalized.includes("setting") || normalized.includes("settings"))) {
            setShowSettings(false);
        }

        if (normalized.includes("b") || normalized.includes("breath")) {
            setIndoorAlgorithm('BFS');
        }
        if (normalized.includes("d") || normalized.includes("depth")) {
            setIndoorAlgorithm('DFS');
        }
        if (normalized.includes("save")) {
            handleSaveSettings();
        }

        if (normalized.includes("edit map")) {
            navigate('/editmap');
        }

        if (normalized.includes("left")) {
                rotateCounterclockwise(mapRef.current);
            }
        if (normalized.includes("right")) {
            rotateClockwise(mapRef.current);
        }
        if (normalized.includes("floor one")) {
            setSelectedFloor(1);
        } else if (normalized.includes("floor three")) {
            setSelectedFloor(3);
        } else if (normalized.includes("floor four")) {
            setSelectedFloor(4);
        }

    }, [transcript, handleAddressSubmit, handleSubmitPathfinding, handleVoiceCommand, clearAllRoutes, setShowSettings, setIndoorAlgorithm, navigate, handleOutdoorStepNavigation]);

    // the actual html of this freaking long file
    return (
        <div className="w-screen h-screen overflow-hidden relative">
            {/* Settings Modal/Drawer */}
            {showSettings && (
                <div className="fixed top-0 left-0 w-80 h-full bg-[#FBF8F3] z-50 shadow-2xl flex flex-col p-6 rounded-2xl animate-slide-in border border-[#D0E2E6]" style={{maxWidth:'100vw'}}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-[#669295]">Settings</h2>
                        <button onClick={() => setShowSettings(false)} className="text-[#669295] font-semibold hover:underline px-2 py-1 rounded transition" title="Close settings">Close Setting</button>
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-semibold mb-2 text-[#669295]">Indoor Pathfinding Algorithm:</label>
                        <div className="flex flex-col gap-2">
                            <label className="flex items-center gap-2 cursor-pointer" title="Breadth-First Search: Finds the shortest path in terms of number of steps.">
                                <input type="radio" name="algo" value="BFS" checked={indoorAlgorithm==='BFS'} onChange={()=>setIndoorAlgorithm('BFS')} />
                                <span>BFS</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer" title="Depth-First Search: Explores as far as possible along each branch before backtracking.">
                                <input type="radio" name="algo" value="DFS" checked={indoorAlgorithm==='DFS'} onChange={()=>setIndoorAlgorithm('DFS')} />
                                <span>DFS</span>
                            </label>
                        </div>
                    </div>
                    {/* Map Style Selection*/}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold mb-2 text-[#669295]">Map Type:</label>
                        <div className="flex flex-col gap-2">
                            <label className="flex items-center gap-2 cursor-pointer" title="Standard map with place labels.">
                                <input type="radio" name="mapType" value="roadmap" checked={mapTypeId === 'roadmap'} onChange={() => setMapTypeId('roadmap')} />
                                <span>Roadmap</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer" title="Satellite imagery.">
                                <input type="radio" name="mapType" value="satellite" checked={mapTypeId === 'satellite'} onChange={() => setMapTypeId('satellite')} />
                                <span>Satellite</span>
                            </label>
                        </div>
                    </div>
                    {/* Label Visibility Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold mb-2 text-[#669295]">Label Visibility:</label>
                        <div className="flex flex-col gap-2">
                            <label className="flex items-center gap-2 cursor-pointer" title="Show place names and other labels on the map.">
                                <input type="radio" name="showLabels" value="true" checked={showLabels === true} onChange={() => setShowLabels(true)} />
                                <span>Show Labels</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer" title="Hide place names and other labels.">
                                <input type="radio" name="showLabels" value="false" checked={showLabels === false} onChange={() => setShowLabels(false)} />
                                <span>Hide Labels</span>
                            </label>
                        </div>
                    </div>
                    {/* Show Full Address on Current Location */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold mb-2 text-[#669295]">Current Location Display:</label>
                        <div className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" id="showFullAddress" checked={showFullAddress} onChange={() => setShowFullAddress(v => !v)} />
                            <span htmlFor="showFullAddress">Show Full Address on Current Location</span>
                        </div>
                    </div>
                    {/* TTS Restart on Volume Change Setting */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold mb-2 text-[#669295]">TTS Volume Change Behavior:</label>
                        <div className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                id="restartTTSOnVolumeChange"
                                checked={restartTTSOnVolumeChange}
                                onChange={e => {
                                    setRestartTTSOnVolumeChange(e.target.checked);
                                    localStorage.setItem('restartTTSOnVolumeChange', e.target.checked.toString());
                                }}
                            />
                            <span htmlFor="restartTTSOnVolumeChange" className="text-sm text-[#669295]">Restart speech at new volume</span>
                        </div>
                        <span className="text-xs text-[#669295]">When enabled, changing the TTS volume while speech is playing will immediately restart the current step at the new volume.</span>
                    </div>
                    <button onClick={handleSaveSettings} className="w-full bg-[#669295] hover:bg-[#507875] text-white font-medium py-2 px-4 rounded-md transition-colors">Save</button>
                </div>
            )}

            {/* gives the error screen thingy */}
            {directionsError && (
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-10 shadow-md">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{directionsError}</span>
                </div>
            )}

            <ContactUsHeading/>

            {/*actually loads the map */}
            <GoogleMap
                onLoad={onLoad}
                onUnmount={onUnmount}
                mapContainerStyle={{ width: '100%', height: '90%' }}
                options={{
                    mapTypeId: mapTypeId,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                    draggable: true,
                    mapId: "de3bcfdbb5cb72f9",
                    gestureHandling: 'cooperative',
                    rotateControl: true,
                    heading: 0,
                    tilt: 0,
                    styles: !showLabels ? [ 
                        {
                            featureType: "all",
                            elementType: "labels",
                            stylers: [{ visibility: "off" }]
                        }
                    ] : [] 
                }}
            >
                {travelMode === 'TRANSIT' && <TransitLayer />}

                {/* make into an icon of a video that opens to a video popup at the bottom right corner*/}
                <div className="z-20 fixed bottom-6 right-15">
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

                {/*this is for the side bar */}
                <div className="z-20 flex items-start left-0">
                    {isSidebarOpen && (
                        <div className="w-80 max-h-[calc(100vh-100px)] rounded-bl-2xl rounded-br-2xl shadow-xl bg-[#FBF8F3] backdrop-blur-md flex flex-col pointer-events-auto overflow-hidden">
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4">
                            {/* Mode toggle */}
                                <div className="flex justify-center gap-2">
                                    <button
                                        title="Driving"
                                        onClick={() => setTravelMode('DRIVING')}
                                        className={`p-2 rounded-md border ${travelMode === 'DRIVING' ? 'bg-[#9EC3C0]' : 'hover:bg-[#D0E2E6]'}`}
                                    >
                                        <CarIcon />
                                    </button>
                                    <button
                                        title="Transit"
                                        onClick={() => setTravelMode('TRANSIT')}
                                        className={`p-2 rounded-md border ${travelMode === 'TRANSIT' ? 'bg-[#9EC3C0]' : 'hover:bg-[#D0E2E6]'}`}
                                    >
                                        <TransitIcon />
                                    </button>
                                    <div className="border flex flex-col items-center bg-[#D0E2E6] hover:bg-[#b8d3d8] transition duration-300 rounded-xl px-3 py-2">
                                        <button
                                            onClick={() => rotateCounterclockwise(mapRef.current)}
                                            className=' text-sm font-bold'>
                                            Rotate Left</button>
                                        <GiAnticlockwiseRotation  className='font-bold'> </GiAnticlockwiseRotation>
                                    </div>
                                    <div className="border flex flex-col items-center bg-[#D0E2E6] hover:bg-[#b8d3d8] transition duration-300 rounded-xl px-2 py-2">
                                        <button
                                            onClick={() => rotateClockwise(mapRef.current)}
                                            className=' text-sm font-bold'>
                                            Rotate Right</button>
                                        <GiClockwiseRotation className='font-bold'> </GiClockwiseRotation>
                                    </div>
                                </div>

                                {/* Address Box */}
                                <div className="w-full">
                                    <AddressInputBox
                                        onSubmit={handleAddressSubmit}
                                        isLoaded={isLoaded}
                                        addressValue={originAddress ?? ''}
                                        onAddressChange={handleOriginAddressChange}
                                        showFullAddress={showFullAddress}
                                        onCoordsObtained={setCurrentLocationCoords}
                                    />
                                </div>

                                {/* Department / Locations */}
                                <div className="w-full pt-4 space-y-2">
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
                                                className={`w-full text-left flex justify-between items-center px-2 py-1 hover:bg-gray-200 border-black rounded-md font-medium ${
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
                                                                    ? 'bg-gray-200'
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

                                {/* Show indoor pathfinding */}
                                {readyToSubmit && (
                                    <>
                                        {/* Floor 1 and 3/4 toggle for phlebotomy and wards */}
                                        {needFloors && (
                                            <div className="flex gap-2 mt-2">
                                                <button
                                                    className="flex-1 bg-[#669295] text-white px-3 py-2 rounded hover:bg-[#507875] transition"
                                                    onClick={() => {
                                                        console.log("setting selected floor to 1");
                                                        setSelectedFloor(1);
                                                    }}
                                                >
                                                    Floor 1
                                                </button>
                                                <button
                                                    className="flex-1 bg-[#669295] text-white px-3 py-2 rounded hover:bg-[#507875] transition"
                                                    onClick={() => {
                                                        clearFloorPlanOverlays();
                                                        if (selectedDepartment === "phlebotomy") {
                                                            console.log("setting selected floor to 4");
                                                            setSelectedFloor(4);
                                                        } else if (selectedDepartment === "wards") {
                                                            console.log("setting selected floor to 3");
                                                            setSelectedFloor(3);
                                                        }
                                                    }}
                                                >
                                                    {selectedDepartment === "phlebotomy" ? "Floor 4" : "Floor 3"}
                                                </button>
                                            </div>
                                        )}
                                        <button
                                            onClick={handleSubmitPathfinding}
                                            className="w-full bg-[#669295] hover:bg-[#D7E4E1] text-white font-medium py-2 px-4 rounded-md transition-colors"
                                        >
                                            Show Indoor Pathfinding
                                        </button>
                                    </>
                                )}

                                {/* Clear routes */}
                                {(directionsResponse || pathPolylineRef.current || floorPlanOverlaysRef.current.length > 0) && (
                                    <button
                                        onClick={clearAllRoutes}
                                        className="w-full bg-[#E1C16E] hover:bg-[#bd9f51] text-white font-medium py-2 px-4 rounded-md transition-colors"
                                    >
                                        Clear All Routes
                                    </button>
                                )}

                                {isSidebarOpen && (
                                    <button
                                        onClick={() => setShowSettings(true)}
                                        className="self-center mb-2 px-4 py-1 rounded-full border text-sm font-medium transition-colors bg-gray-100 hover:bg-[#D0E2E6] text-[#669295] border-[#D0E2E6] shadow"
                                        style={{ marginTop: 0 }}
                                    >
                                        Open Settings
                                    </button>
                                )}
                            </div>
                        </div>
                        )}

                        {/* Collapse toggle */}
                        <button
                            onClick={() => setIsSidebarOpen(prev => !prev)}
                            className="bg-[#FBF8F3] shadow-md rounded-r-md px-2 py-2 hover:bg-gray-100 transition-all mt-4 z-30"
                        >
                            {isSidebarOpen ? '❮' : '❯'}
                        </button>
                    </div>

                {isAdmin &&
                    <div className="absolute top-0 right-0 z-20 flex items-start p-2">
                        <button
                            onClick={() => navigate('/editmap')}
                            className="bg-[#E1C16E] text-white px-4 py-2 rounded hover:bg-[#bd9f51] transition"
                        >
                            Go to Edit Map
                        </button>
                    </div>
                }

                {(() => { 
                    const shouldRenderService = startPoint && destination && shouldFetchDirections();

                    console.log(`DirectionsService check: startPoint=${!!startPoint}, destination=${!!destination}, shouldFetchDirections=${shouldFetchDirections()}, RESULT=${shouldRenderService}`);

                    if (shouldRenderService) {
                        const startKey = typeof startPoint === 'string' ? startPoint : `${startPoint.lat},${startPoint.lng}`;
                        return (
                            <DirectionsService
                                key={`${startKey}-${destination?.lat}-${destination?.lng}-${travelMode}-${JSON.stringify(waypoints)}`}
                                options={{
                                    destination: destination,
                                    origin: startPoint,
                                    travelMode: travelMode as google.maps.TravelMode,
                                    waypoints: waypoints,
                                    optimizeWaypoints: travelMode === 'DRIVING',
                                }}
                                callback={directionsCallback}
                            />
                        );
                    }
                    return null;
                })()}


                <React.Fragment>
                    {(() => { 
                        const shouldRenderRenderer: boolean = (directionsResponse != null) && (startPoint != null) && (destination != null);

                        console.log("------------");
                        //console.log("start pt: ", startPoint);
                        //console.log("destination pt: ", destination);
                        //console.log("directionsResponse: ", (directionsResponse != null));
                        //console.log("!routesClear: ", !routesCleared);


                         console.log(`DirectionsRenderer check: directionsResponse=${!!directionsResponse}, startPoint=${!!startPoint}, destination=${!!destination}, routesCleared=${routesCleared}, RESULT=${shouldRenderRenderer}`);
                        
                         console.log("+====+ shouldRenderRenderer: ", shouldRenderRenderer);
                         if (shouldRenderRenderer) {
                             console.log("Rendering/Updating DirectionsRenderer...");
                            if (mapRef.current) {
                                if (directionsRendererRef.current) {
                                    directionsRendererRef.current.setMap(null); 
                                }
                                directionsRendererRef.current = new google.maps.DirectionsRenderer({
                                    ...directionsRendererOptions,
                                    map: mapRef.current
                                });
                                directionsRendererRef.current.setDirections(directionsResponse);
                            } else {
                                console.warn("Map ref not available for DirectionsRenderer");
                            }
                        } else if (directionsRendererRef.current && (!directionsResponse)) {
                            console.log("dir render ref curr: ", directionsRendererRef.current);
                            console.log("!directionsResponse: ", !directionsResponse);
                            console.log("routesClear: ", routesCleared);

                            console.log("Conditions not met for Renderer.");
                             directionsRendererRef.current.setMap(null); 
                        }
                        return null; 
                    })()}
                </React.Fragment>

                {(directionsResponse && startPoint && destination && showDirectionsSidebar) && (
                    <div className="fixed top-0 right-0 h-full w-80 bg-white/95 border-l border-[#D0E2E6] shadow-2xl z-40 flex flex-col p-4 gap-4 overflow-hidden" style={{maxWidth:'100vw'}}>
                        <div className="flex items-center justify-between mb-2 flex-shrink-0">
                            <h2 className="text-lg font-bold text-[#669295]">Directions</h2>
                            <button
                                title="Close directions sidebar"
                                onClick={() => setShowDirectionsSidebar(false)}
                                className="ml-1 p-1.5 rounded hover:bg-[#F8D7DA] focus:outline-none text-[#B94A48]"
                                style={{ fontWeight: 'bold', fontSize: '1.2rem' }}
                            >
                                ×
                            </button>
                        </div>
                        {/* TTS Volume Slider */}
                        <div className="flex items-center gap-2 mt-2 mb-2">
                            <label htmlFor="tts-volume" className="text-sm text-[#669295] font-medium">TTS Volume</label>
                            <input
                                id="tts-volume"
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={ttsVolume}
                                onChange={e => {
                                    /**
                                     * Handles TTS volume change. If enabled in settings and TTS is currently speaking, restarts the current step at the new volume.
                                     * @param {React.ChangeEvent<HTMLInputElement>} e
                                     */
                                    const v = parseFloat(e.target.value);
                                    setTtsVolume(v);
                                    localStorage.setItem('ttsVolume', v.toString());
                                    if (restartTTSOnVolumeChange && ttsIsSpeaking) {
                                        stopSpeaking();
                                        if (showDirectionsSidebar) {
                                            if (currentOutdoorStepIndex >= 0 && outdoorSteps.length > 0) {
                                                speakText(outdoorSteps[currentOutdoorStepIndex]);
                                            } else if (currentIndoorStepIndex >= 0 && indoorDirections.length > 0) {
                                                speakText(indoorDirections[currentIndoorStepIndex]);
                                            }
                                        }
                                    }
                                }}
                                className="w-24 accent-[#669295]"
                            />
                            <span className="text-xs text-[#669295]">{Math.round(ttsVolume * 100)}%</span>
                        </div>
                        <div className="flex-grow overflow-y-auto space-y-4 pr-2 pb-4">
                            {directionsResponse && (
                                <div>
                                    <h3 className="text-md font-semibold text-[#333] mb-2 border-b pb-1">Outdoor Directions</h3>
                                    <ol className="list-decimal list-inside space-y-1 text-sm text-[#333]">
                                        {outdoorSteps.map((instr, idx) => (
                                            <li
                                                key={`outdoor-${idx}`}
                                                className={`p-1 rounded ${idx === currentOutdoorStepIndex ? 'bg-[#D0E2E6]' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: instr }}
                                            />
                                        ))}
                                    </ol>
                                    <div className="flex justify-between mt-2">
                                        <button
                                            onClick={() => handleOutdoorStepNavigation('prev')}
                                            disabled={currentOutdoorStepIndex <= 0}
                                            className="px-3 py-1 text-sm bg-blue-500 text-white rounded disabled:opacity-50 hover:bg-blue-600"
                                        >
                                            Previous Step
                                        </button>
                                        <button
                                            onClick={() => handleOutdoorStepNavigation('next')}
                                            disabled={currentOutdoorStepIndex >= outdoorSteps.length - 1}
                                            className="px-3 py-1 text-sm bg-teal-500 text-white rounded disabled:opacity-50 hover:bg-teal-600"
                                        >
                                            Next Step
                                        </button>
                                    </div>
                                </div>
                            )}

                            {directionsResponse && indoorDirections.length > 0 && (
                                <hr className="my-3 border-gray-300"/>
                            )}

                            {indoorDirections.length > 0 && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-md font-semibold text-[#333] border-b pb-1 flex-grow">Indoor Directions ({indoorAlgorithm})</h3>
                                    </div>
                                    <ol className="list-decimal list-inside space-y-1 text-sm text-[#333]">
                                        {destinationName && departmentStartpoints[selectedDepartment.toLowerCase()] && (
                                          <li className={`p-1 rounded font-medium italic ${currentIndoorStepIndex === -1 ? 'bg-[#D0E2E6]' : ''}`}>
                                                Start at entrance: {departmentStartpoints[selectedDepartment.toLowerCase()]}
                                            </li>
                                        )}
                                        {indoorDirections.map((instr, idx) => (
                                            <li
                                                key={`indoor-${idx}`}
                                                className={`p-1 rounded ${idx === currentIndoorStepIndex ? 'bg-[#D0E2E6]' : ''}`}
                                            >
                                                {instr}
                                            </li>
                                        ))}
                                         {destinationName && departmentEndpoints[selectedDepartment.toLowerCase()] && (
                                           <li className={`p-1 rounded font-medium italic ${currentIndoorStepIndex === indoorDirections.length ? 'bg-[#D0E2E6]' : ''}`}>
                                                Arrive at destination: {departmentEndpoints[selectedDepartment.toLowerCase()]}
                                            </li>
                                         )}
                                    </ol>
                                    <div className="flex justify-between mt-2">
                                         <button
                                             onClick={() => handleIndoorStepNavigation('prev')}
                                             disabled={currentIndoorStepIndex <= 0}
                                             className="px-3 py-1 text-sm bg-blue-500 text-white rounded disabled:opacity-50 hover:bg-blue-600"
                                         >
                                             Previous Step
                                         </button>
                                         <button
                                             onClick={() => handleIndoorStepNavigation('next')}
                                             disabled={currentIndoorStepIndex >= indoorDirections.length - 1}
                                             className="px-3 py-1 text-sm bg-teal-500 text-white rounded disabled:opacity-50 hover:bg-teal-600"
                                         >
                                             Next Step
                                         </button>
                                     </div>
                                </div>
                            )}

                            {directionsResponse && directionsResponse.routes.length > 1 && (
                                <div className="mt-4">
                                    <h4 className="text-md font-semibold text-[#333] mb-2 border-t pt-2">Alternative Routes</h4>
                                    <div className="space-y-1">
                                        {directionsResponse.routes.map((route, index) => (
                                            <button
                                                key={`route-${index}`}
                                                onClick={() => {
                                                    setSelectedRouteIndex(index);
                                                    directionsRendererRef.current?.setRouteIndex(index);
                                                    setCurrentOutdoorStepIndex(0);
                                                    stopSpeaking(); 
                                                }}
                                                className={`w-full text-left p-2 rounded border ${index === selectedRouteIndex ? 'bg-blue-100 border-blue-300' : 'bg-gray-50 hover:bg-gray-100 border-gray-200'}`}
                                            >
                                                <span className="font-medium text-sm">{route.summary || `Route ${index + 1}`}</span>
                                                <span className="block text-xs text-gray-600">
                                                    {route.legs[0]?.distance?.text} • {route.legs[0]?.duration?.text}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {(!showDirectionsSidebar && (directionsResponse || indoorDirections.length > 0) && startPoint && destination) && (
                     <button
                         className="fixed top-1/2 right-2 z-50 bg-[#669295] text-white rounded-full shadow-lg p-3 flex items-center justify-center hover:bg-[#507875] transition-all border border-[#D0E2E6]"
                         style={{ transform: 'translateY(-50%)' }}
                         title="Show directions sidebar"
                         onClick={() => setShowDirectionsSidebar(true)}
                     >
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4ZM4 6V18H20V6H4Z" fill="white"/>
                            <path d="M6 10H18V12H6V10Z" fill="white"/>
                            <path d="M6 14H14V16H6V14Z" fill="white"/>
                        </svg>
                     </button>
                 )}
            </GoogleMap>
        </div>
    );
};
export default DirectingMap;