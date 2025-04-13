import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
    GoogleMap,
    DirectionsService,
    DirectionsRenderer,
    TransitLayer,
    GroundOverlay,
    Polyline,
    InfoWindow
} from '@react-google-maps/api';
import AddressInputBox from "./AddressInputBox.tsx";
import {
    Sidebar,
    SidebarHeader,
    SidebarFooter,
    SidebarContent,
    SidebarGroup,
    SidebarProvider,
} from './ui/Sidebar.tsx';
import {DirectoryCombobox} from "./directory-combobox.tsx";
import DirectoryTabs from "./DirectoryTabs.tsx";

// import {AdvancedMarker} from '@vis.gl/react-google-maps'
type TravelMode = "DRIVING" | "TRANSIT";
const locations = [
    {
        name: 'Chestnut Hill',
        coords: { lat: 42.3212, lng: -71.1662 },
        departments: ['Cardiology', 'Pediatrics']
    },
    {
        name: '20 Patriot Place',
        coords: { lat: 42.0905, lng: -71.2643 },
        departments: ['Orthopedics', 'Radiology']
    },
    {
        name: '22 Patriot Place',
        coords: { lat: 42.0906, lng: -71.2645 },
        departments: ['Neurology', 'Dermatology']
    }
];

interface DirectingMapProps {
    startPoint: string | null;
    destination: google.maps.LatLngLiteral;
    parkingLotWaypoint: google.maps.LatLngLiteral;
    isLoaded: boolean;
    handleAddressSubmit: (address: string) => void;
}

const CarIcon = () => ( // commutes-driving-icon from Google Maps
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-5h14v5z"/>
        <circle cx="7.5" cy="14.5" r="1.5"/>
        <circle cx="16.5" cy="14.5" r="1.5"/>
    </svg>
);

const TransitIcon = () => ( // commutes-transit-icon from Google Maps
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h12v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zm5.66 3H6.43c.61-.52 2.06-1 5.57-1 3.71 0 5.12.46 5.66 1zM11 7v3H6V7h5zm2 0h5v3h-5V7zm3.5 10h-9c-.83 0-1.5-.67-1.5-1.5V12h12v3.5c0 .83-.67 1.5-1.5 1.5z"/>
        <circle cx="8.5" cy="14.5" r="1.5"/>
        <circle cx="15.5" cy="14.5" r="1.5"/>
    </svg>
);


//coordinates for nodes in pathfinding
const testPath = [
    {lat: 42.092691549136106, lng: -71.26562898184429},
    {lat: 42.092547713773236, lng: -71.26631098312569},
    {lat: 42.09294405931751, lng: -71.26597644354976},
    {lat: 42.09245075790015, lng: -71.265643339766}
]

const DirectingMap: React.FC<DirectingMapProps> = ({ startPoint, destination, parkingLotWaypoint, isLoaded, handleAddressSubmit}) => {
    const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
    const [directionsError, setDirectionsError] = useState<string | null>(null);
    const [travelMode, setTravelMode] = useState<TravelMode>("DRIVING");
    const mapRef = useRef<google.maps.Map | null>(null);
    const lastRequestRef = useRef<{startPoint: string | null, destination: google.maps.LatLngLiteral, travelMode: TravelMode, waypoints?: google.maps.DirectionsWaypoint[]} | null>(null);
    const requestInProgressRef = useRef<boolean>(false);
    const requestTimeoutRef = useRef<number | null>(null);
    const overlayRef = useRef<google.maps.GroundOverlay | null>(null);
    const [mousePosition, setMousePosition] = useState(null);
    const [infoWindowPosition, setInfoWindowPosition] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [expandedLocations, setExpandedLocations] = useState<string[]>([]);

    console.log("origin dir map.tsx: ", startPoint);
    console.log("dest dir map.tsx: ", destination);
    console.log("parking lot: ", parkingLotWaypoint);

    const directionsRendererOptions = useMemo((): google.maps.DirectionsRendererOptions => {
        return {
            preserveViewport: true,
            suppressMarkers: false
        };
    }, []);
    console.log("parking lot lat: ", parkingLotWaypoint.lat)
    console.log("parking lot lng: ", parkingLotWaypoint.lng)
    console.log("dest in dir lat: ", destination.lat)
    console.log("dest in dir lng: ", destination.lng)
    console.log("start in dir lat: ", startPoint)

    const handleMouseMove = (event) => {
        setMousePosition({ lat: event.latLng.lat(), lng: event.latLng.lng() });
        setInfoWindowPosition({ lat: event.latLng.lat(), lng: event.latLng.lng() });
    };

    const toggleLocation = (name: string) => {
        setExpandedLocations(prev =>
            prev.includes(name)
                ? prev.filter(l => l !== name)
                : [...prev, name]
        );
    };


    const onLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;
        map.setCenter(destination);
        map.setZoom(19);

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
        }

        (async () => {
            const rawResponse = await fetch('/api/mapping', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    filePath: "src/pathfinding/pathfindingNodes.json",
                    startLat: parkingLotWaypoint.lat,
                    startLong: parkingLotWaypoint.lng,
                    destLat: destination.lat,
                    destLong: destination.lng
                })
            });
            const content = await rawResponse.json();
            console.log("printing out api call from directing map.tsx: ", content);

            const coords = [];
            if(content && content.graphArr.length > 0) {
                for (let i = 0; i < content.graphArr.length; i++) {
                    coords.push({
                        lat: content.graphArr[i].x,
                        lng: content.graphArr[i].y
                    })
                }
                //console.log("coords = ", coords);
            }
            //defining a path from Google given a list of coordinates
            const linePath = new google.maps.Polyline({
                path: coords,
                geodesic: true,
                strokeColor: "#FF0000",
                strokeOpacity: 1.0,
                strokeWeight: 2
            });
            console.log("line path is: ", linePath);
            linePath.setMap(map);
        })();

        const boundsP20 = new window.google.maps.LatLngBounds(
            { lat: 42.092543, lng: -71.266610 }, //south, west => west inc = more left
            { lat: 42.093138, lng: -71.265487 } //north, east => east inc = more left
        );

        const boundsP22F3 = new window.google.maps.LatLngBounds(
            { lat: 42.094243, lng: -71.267610 }, //south, west => west inc = more left
            { lat: 42.094138, lng: -71.266487 } //north, east => east inc = more left
        );

        const boundsP22F4 = new window.google.maps.LatLngBounds(
            { lat: 42.092543, lng: -71.266610 },
            { lat: 42.093138, lng: -71.265487 }
        )

        const overlayP20 = new RotatedOverlay(boundsP20, "/20-FLOOR1-TRANSPARENT.png", -18.75);
        const overlayP22F3 = new RotatedOverlay(boundsP22F3, "/22-FLOOR3-BASIC-1-TRANSPARENT.png", -18.75);
        const overlayP22F4 = new RotatedOverlay(boundsP22F3, "/22-FLOOR4-TRANSPARENT.png", -18.75);

        overlayP20.setMap(map);
        console.log("Overlay added", overlayP20);

        //overlayP22F3.setMap(map);
        //console.log("Overlay added", overlayP22F3);

        //overlayP22F4.setMap(map);
        //console.log("Overlay added", overlayP22F4);



    }, [destination]);

    const onUnmount = useCallback(() => {
        mapRef.current = null;
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }
        if (overlayRef.current) {
            overlayRef.current.setMap(null);
            overlayRef.current = null;
        }
    }, []);

    const waypoints = useMemo((): google.maps.DirectionsWaypoint[] => {
        if (travelMode === 'DRIVING') {
            return [{ location: parkingLotWaypoint, stopover: true }];
        }
        return [];
    }, [travelMode, parkingLotWaypoint]);

    const shouldFetchDirections = useCallback(() => {
        if (!startPoint) return false;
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

    useEffect(() => {
        if (startPoint && shouldFetchDirections()) {
            setDirectionsError(null);
            requestInProgressRef.current = true;

            if (requestTimeoutRef.current) {
                window.clearTimeout(requestTimeoutRef.current);
            }

            requestTimeoutRef.current = window.setTimeout(() => {
                requestInProgressRef.current = false;
            }, 10000);
        }
    }, [startPoint, shouldFetchDirections]);

    const directionsCallback = (response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
        if (requestTimeoutRef.current) {
            window.clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
        }

        requestInProgressRef.current = false;

        if (status === 'OK' && response) {
            setDirectionsResponse(response);
            setDirectionsError(null);

            if (startPoint) {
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

    return (
            <div className="w-full h-full relative">
                {directionsError && (
                    <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-10 shadow-md">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{directionsError}</span>
                    </div>
                )}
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

                    {infoWindowPosition && (
                        <InfoWindow position={infoWindowPosition}>
                            <div>
                                Latitude: {mousePosition.lat.toFixed(6)}, Longitude:{' '}
                                {mousePosition.lng.toFixed(6)}
                            </div>
                        </InfoWindow>
                    )}

                    {travelMode === 'TRANSIT' && <TransitLayer />}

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
                                                className="w-full text-left flex justify-between items-center px-2 py-1 hover:bg-gray-200 rounded-md font-medium"
                                            >
                                                {location.name}
                                                <span>{expandedLocations.includes(location.name) ? '▼' : '›'}</span>
                                            </button>

                                            {expandedLocations.includes(location.name) && (
                                                <div className="pl-4 mt-1 space-y-1">
                                                    {location.departments.map(dept => (
                                                        <button
                                                            key={dept}
                                                            onClick={() => {
                                                                //how to get positin and render/??? AHHHHH
                                                            }}
                                                            className="w-full text-left text-sm px-2 py-1 rounded hover:bg-blue-50"
                                                        >
                                                            {dept}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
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