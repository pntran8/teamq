import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DirectoryTabs from '../components/DirectoryTabs.tsx';
import GoogleMapContainer from "../components/GoogleMapContainer.tsx";
import HomePageHeader from "../components/home-page-header.tsx";
import {DirectoryCombobox} from "../components/directory-combobox.tsx";

const parkingLotCoords: google.maps.LatLngLiteral = {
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

const departmentDestinations: { [key: string]: google.maps.LatLngLiteral } = {
    wards: leftEntranceCoords,
    imaging: rightEntrance1Coords,
    urgent: rightEntrance1Coords,
    phlebotomy: rightEntrance1Coords,
    pharmacy: rightEntrance1Coords,
    specialty: rightEntrance2Coords,
};
const defaultDestination = leftEntranceCoords;

const DirectoryPage = () => {
    const [originAddress, setOriginAddress] = useState<string | null>(null);
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [loadingState, setLoadingState] = useState<'idle' | 'fetching' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');

    useEffect(() => {
        const cachedData = localStorage.getItem('mapsApiKeyData');

        if (cachedData) {
            try {
                const { key, timestamp } = JSON.parse(cachedData);
                const oneHour = 60 * 60 * 1000;

                if (key && Date.now() - timestamp < oneHour) {
                    setApiKey(key);
                    setLoadingState('idle');
                    return;
                }
            } catch (e) {
                console.error('Error parsing cached API key:', e);
                setErrorMessage(
                    'Error reading cached map configuration. Fetching new configuration...'
                );
            }
        }

        setLoadingState('fetching');
        fetch('/api/maps/key')
            .then((res) => {
                if (!res.ok) {
                    throw new Error(
                        `Server returned status ${res.status}. Please try again later.`
                    );
                }
                return res.json();
            })
            .then((data) => {
                if (data.apiKey) {
                    setApiKey(data.apiKey);
                    setLoadingState('idle');
                    setErrorMessage(null);

                    localStorage.setItem(
                        'mapsApiKeyData',
                        JSON.stringify({
                            key: data.apiKey,
                            timestamp: Date.now(),
                        })
                    );
                } else {
                    throw new Error('Invalid response from server: API key not found');
                }
            })
            .catch((error) => {
                console.error('Error fetching Google Maps API key:', error);
                setLoadingState('error');
                setErrorMessage(
                    error.message || 'Failed to fetch map configuration. Please try again later.'
                );
            });
    }, []);

    const handleAddressSubmit = useCallback((address: string) => {
        if (address !== originAddress) {
            setOriginAddress(address);
        }
    }, [originAddress]);


    const handleDepartmentChange = useCallback((departmentValue: string) => {
        setSelectedDepartment(departmentValue);
    }, []);

    const finalDestination = useMemo(() => {
        console.log("dept lat: ", departmentDestinations[selectedDepartment].lat)
        console.log("dept lng: ", departmentDestinations[selectedDepartment].lng)
        return departmentDestinations[selectedDepartment] || defaultDestination;
    }, [selectedDepartment]);

    let content;
    if (loadingState === 'fetching') {
        content = (
            <div className="p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded">
                {errorMessage || 'Fetching map configuration...'}
            </div>
        );
    } else if (loadingState === 'error') {
        content = (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <strong className="font-bold">Error: </strong>
                <span>
                    {errorMessage || 'Failed to load map configuration. Please check backend logs.'}
                </span>
            </div>
        );
    } else if (!apiKey) {
        content = (
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <strong className="font-bold">Error: </strong>
                <span>
                    Map API Key not available. Please contact support if this issue persists.
                </span>
            </div>
        );
    } else {
        content = (
            <div className="flex flex-col items-center w-full">
                <GoogleMapContainer
                    apiKey={apiKey}
                    originAddress={originAddress}
                    finalDestination={finalDestination}
                    parkingLotCoords={parkingLotCoords}
                    handleAddressSubmit={handleAddressSubmit}
                />
            </div>
        );
    }

    return (
        <div className="bg-other-primary">
            <HomePageHeader />
            <div className="flex flex-row items-top w-full h-full">
                <div className="flex items-start">
                    <DirectoryCombobox onDepartmentChange={handleDepartmentChange}/>
                 </div>
                <div className={"w-4/5"}>
                    <DirectoryTabs toHospital={content}/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryPage;