// Patriot Place parking and entrances
export const patriotPlaceParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.092252294892354,
    lng: -71.26653115057346
};

export const faulknerParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.30172779586684,
    lng: -71.12778431419649
};

export const belkinParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.30109878107612,
    lng: -71.1275465915831
};

//TODO
export const mainCampParkingLotCoords: google.maps.LatLngLiteral = {
    lat: 42.33584620523358,
    lng: -71.10718603548314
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
    lat: 42.30125346053975,
    lng: -71.12776942875735
};

export const belkinEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.301591667119865,
    lng: -71.12727454922997
};

//TODO main campus
export const mainCampEntranceCoords: google.maps.LatLngLiteral = {
    lat: 42.336104094502396,
    lng: -71.10720771610707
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

    //belkin
    belkin: belkinEntranceCoords,

    // main campus
    surgery: mainCampEntranceCoords,
    family: mainCampEntranceCoords,
    transformative: mainCampEntranceCoords,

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

    // belkin
    'belkin': "BL101",

    //TODO main camp startpt
    'surgery': "BM101"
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

    // faulkner endpoint
    'orthopedics': "FK107",
    'radiology': "FK105",

    // belkin
    'belkin': "BL104",

    //TODO main camp end point
    'surgery': "BM102"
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
    'belkin': ["BL", 1],

    //TODO main camp dep locations (should be BM, 1)
    'surgery': ["BM", 1],
    'family': ["BM", 1],
    'transformative': ["BM", 1]
};

export const locationParkingLots: { [key: string]: google.maps.LatLngLiteral } = {
    "20 Patriot Place": patriotPlaceParkingLotCoords,
    "22 Patriot Place": patriotPlaceParkingLotCoords,
    "Chestnut Hill": chestnutHillParkingLotCoords,
    "Faulkner": faulknerParkingLotCoords,
    "Belkin": belkinParkingLotCoords,
    "Main Campus": mainCampParkingLotCoords,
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
        coords: { lat: 42.30125346053975, lng: -71.12776942875735 },
        departments: ['Orthopedics', 'Radiology', 'Belkin']
    },
    {
        name: 'Main Campus',
        coords: { lat: 42.33640390903969, lng: -71.10728631889413 },
        departments: ['Surgery', 'Family', 'Transformative']
    }
];