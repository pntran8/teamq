// Patriot Place parking and entrances
export const patriotPlaceParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.092252294892354,
    lng: -71.26653115057346
};

const patriotPlaceF1LeftEntrance: google.maps.LatLngLiteral = {
    lat: 42.092474372300536,
    lng: -71.26643009047065
};

const patriotPlaceF1RightEntrance: google.maps.LatLngLiteral = {
    lat: 42.09260254062617,
    lng: -71.26550954736699
}

const patriotPlace22Entrance: google.maps.LatLngLiteral = {
    lat: 42.092449614967315,
    lng: -71.26658042566508
}

// Chestnut Hill parking and entrance - NOT the right coords
export const chestnutHillParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.326363857462844,
    lng: -71.1498681120102
};

const chestnutHillEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.32599867704418,
    lng: -71.1490826027019
};

export const faulknerEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.30152722513101,
    lng: -71.12837829020373,
};

export const departmentDestinations: { [key: string]: google.maps.LatLngLiteral } = {
    // Patriot Place departments
    wards: patriotPlace22Entrance,
    imaging: patriotPlaceF1LeftEntrance,
    urgent: patriotPlaceF1LeftEntrance,
    phlebotomy: patriotPlace22Entrance,
    pharmacy: patriotPlaceF1LeftEntrance,
    specialty: patriotPlaceF1LeftEntrance,

    // Chestnut Hill departments
    cardiology: chestnutHillEntranceCoords,
    pediatrics: chestnutHillEntranceCoords,

    // fualkner???
    orthopedics: faulknerEntranceCoords,
    radiology: faulknerEntranceCoords,
    belkin: faulknerEntranceCoords,
};

export const departmentStartpoints = {
    // Patriot Place startpoints
    'imaging': "RP101",
    'urgent': "RP101",
    'phlebotomy': "LP401",
    'pharmacy': "RP101",
    'specialty': "RP101",
    'wards': "LP301",

    // Chestnut Hill startpoints
    'pediatrics': "CH101",

    // faulkner start point
    'orthopedics': "FK101",
    'radiology': "FK101",

    // @TODO add belkin startpoint
};

//todo: MAKE SURE THESE ARE THE RIGHT NAMES
export const departmentEndpoints = {
    // Patriot Place endpoints
    'imaging': "RP105",
    'urgent': "RP110",
    'phlebotomy': "LP403",
    'pharmacy': "RP108",
    'specialty': "RP112",
    'wards': "LP304",

    // Chestnut Hill endpoints
    'pediatrics': "CH104",

    // faulkner endpoint @TODO
    'orthopedics': "FK106",
    'radiology': "FK107",

    // @TODO add belkin endpoint
};

export const departmentLocations = {
    // Patriot Place department locations (building, floor)
    'imaging': ["20P", 1],
    'urgent': ["20P", 1],
    'phlebotomy': ["22P", 4],
    "pharmacy": ["20P", 1],
    "specialty": ["20P", 1],
    "wards": ["22P", 3],

    // Chestnut Hill department locations (building, floor)
    'pediatrics': ["CH", 1],

    // Faulkner departments (building, floor)
    'orthopedics': ["FK", 1],
    'radiology': ["FK", 1],

    // belkin
    'belkin': ["BL", 1]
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
        departments: ['Pediatrics']
    },
    {
        name: 'Patriot Place',
        coords: { lat: 42.0905, lng: -71.2643 },
        departments: ['Urgent', 'Imaging', 'Phlebotomy', 'Pharmacy', 'Specialty', 'Wards']
    },
    {
        name: 'Faulkner',
        coords: { lat: 42.301499543210454, lng: -71.12841562374025 },
        departments: ['Orthopedics', 'Radiology', 'Belkin']
    }
];