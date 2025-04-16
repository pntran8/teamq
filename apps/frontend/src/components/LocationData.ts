// Patriot Place parking and entrances
export const patriotPlaceParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.092252294892354,
    lng: -71.26653115057346
};
const leftEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.092344171652485,
    lng: -71.26666858943464
};
const rightEntrance1Coords: google.maps.LatLngLiteral = {
    lat: 42.09247625381589,
    lng: -71.26643085933543
};
const rightEntrance2Coords: google.maps.LatLngLiteral = {
    lat: 42.09261331915553,
    lng: -71.26545542350333
};

// Chestnut Hill parking and entrance - NOT the right coords
export const chestnutHillParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.326363857462844,
    lng: -71.1498681120102
};

const chestnutHillEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.32594687584469,
    lng: -71.15009191964056
};

export const departmentDestinations: { [key: string]: google.maps.LatLngLiteral } = {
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

//todo: MAKE SURE THESE ARE THE RIGHT NAMES
export const departmentEndpoints = {
    // Patriot Place endpoints
    imaging: "AD",
    urgent: "AE",
    phlebotomy: "AF",
    pharmacy: "AG",
    specialty: "AH",
    wards: "AI",

    // Chestnut Hill endpoints, departments
    cardiology: "CA",
    pediatrics: "CP",
};

export const locationParkingLots: { [key: string]: google.maps.LatLngLiteral } = {
    "20 Patriot Place": patriotPlaceParkingLotCoords,
    "22 Patriot Place": patriotPlaceParkingLotCoords,
    "Chestnut Hill": chestnutHillParkingLotCoords
};

//TODO make the coordindates right
export const locations = [
    {
        name: 'Chestnut Hill',
        coords: { lat: 42.32596472308937, lng: -71.14973786806448 },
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