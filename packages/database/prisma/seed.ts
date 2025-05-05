import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()

async function main() {
    await prisma.nodes.deleteMany({})

    const staff = await prisma.employee.upsert({
        where: { eid: '680bcdcfaeb5b7dc77f99aa6' },
        update: {
            email: 'staffd25q@gmail.com',
            dept: 'Phlebotomy',
        },
        create: {
            eid: '680bcdcfaeb5b7dc77f99aa6',
            email: 'staffd25q@gmail.com',
            dept: 'Phlebotomy',
        },
    });

    const john = await prisma.employee.upsert({
        where: { eid: '680bd39daeb5b7dc77f99b04' },
        update: {
            email: 'john@gmail.com',
            dept: 'Specialty',
        },
        create: {
            eid: '680bd39daeb5b7dc77f99b04',
            email: 'john@gmail.com',
            dept: 'Specialty',
        },
    });

    const robbie = await prisma.employee.upsert({
        where: { eid: '67ff20e134782da8189b4334' },
        update: {
            email: 'robbie1@gmail.com',
            dept: 'Imaging',
        },
        create: {
            eid: '67ff20e134782da8189b4334',
            email: 'robbie1@gmail.com',
            dept: 'Imaging',
        },
    });

    const wyatt = await prisma.employee.upsert({
        where: { eid: '680bd3c1974c5a13f1a4986b' },
        update: {
            email: 'wyatt@gmail.com',
            dept: 'Cardiology',
        },
        create: {
            eid: '680bd3c1974c5a13f1a4986b',
            email: 'wyatt@gmail.com',
            dept: 'Cardiology',
        },
    });

    const bob = await prisma.employee.upsert({
        where: { eid: '680bd40baeb5b7dc77f99b0d' },
        update: {
            email: 'bob@gmail.com',
            dept: 'Pediatrics',
        },
        create: {
            eid: '680bd40baeb5b7dc77f99b0d',
            email: 'bob@gmail.com',
            dept: 'Pediatrics',
        },
    });

    // After creating staff, john, robbie, wyatt, bob

    await prisma.serviceRequest.create({
        data: {
            name: 'Staff',
            priority: 'High',
            location: 'Phlebotomy',
            status: 'Unassigned',
            date: new Date('2025-03-15T00:00:00Z'),
            comments: '',
            employeeID: staff.eid,
            serviceRequestType: 'Equipment',
            EquipmentRequest: {
                create: {
                    device: 'Crutches',
                    quantity: 2,
                }
            }
        }
    });

    await prisma.serviceRequest.create({
        data: {
            name: 'John',
            priority: 'Medium',
            location: 'Urgent Care',
            status: 'Unassigned',
            date: new Date('2025-05-22T00:00:00Z'),
            comments: '',
            employeeID: john.eid,
            serviceRequestType: 'Interpreter',
            InterpreterRequest: {
                create: {
                    language: 'Spanish',
                    commMode: 'Speaking',
                }
            }
        }
    });

    await prisma.serviceRequest.create({
        data: {
            name: 'Robbie',
            priority: 'Emergency',
            location: 'Imaging',
            status: 'Unassigned',
            date: new Date('2025-07-08T00:00:00Z'),
            comments: '',
            employeeID: robbie.eid,
            serviceRequestType: 'Transportation',
            TransportationRequest: {
                create: {
                    method: 'Helicopter',
                    numPatients: 1,
                }
            }
        }
    });

    await prisma.serviceRequest.create({
        data: {
            name: 'Wyatt',
            priority: 'Low',
            location: 'Pharmacy',
            status: 'Unassigned',
            date: new Date('2025-09-17T00:00:00Z'),
            comments: '',
            employeeID: wyatt.eid,
            serviceRequestType: 'Maintenance',
            MaintenanceRequest: {
                create: {
                    equipment: 'Plumbing',
                    lastFixed: new Date('2022-01-01T00:00:00Z'),
                }
            }
        }
    });

    await prisma.serviceRequest.create({
        data: {
            name: 'Bob',
            priority: 'Medium',
            location: 'Hospital Wards',
            status: 'Unassigned',
            date: new Date('2025-11-30T00:00:00Z'),
            comments: 'Need beds',
            employeeID: bob.eid,
            serviceRequestType: 'Equipment',
            EquipmentRequest: {
                create: {
                    device: 'Bed',
                    quantity: 5,
                }
            }
        }
    });

    // 20 (right) patriot place floor 1 nodes
    const RP101 = await prisma.nodes.create({
        data: {
            name: 'RP101',
            lat: 42.092474,
            lng: -71.26643,
            connections: ["RP102"],
            building: "20P",
            floor: 1
        }
    });
    const RP102 = await prisma.nodes.create({
        data: {
            name: 'RP102',
            lat: 42.092513,
            lng: -71.266293,
            connections: ["RP101", "RP103"],
            building: "20P",
            floor: 1
        }
    });
    const RP103 = await prisma.nodes.create({
        data: {
            name: 'RP103',
            lat: 42.092529,
            lng: -71.266232,
            connections: ["RP102", "RP104", "RP109"],
            building: "20P",
            floor: 1
        }
    });
    const RP104 = await prisma.nodes.create({
        data: {
            name: 'RP104',
            lat: 42.092665,
            lng: -71.266296,
            connections: ["RP103", "RP105", "RP106"],
            building: "20P",
            floor: 1
        }
    });
    const RP105 = await prisma.nodes.create({
        data: {
            name: 'RP105',
            lat: 42.092655,
            lng: -71.26634,
            connections: ["RP104"],
            building: "20P",
            floor: 1
        }
    });
    const RP106 = await prisma.nodes.create({
        data: {
            name: 'RP106',
            lat: 42.092719,
            lng: -71.26632,
            connections: ["RP104", "RP107"],
            building: "20P",
            floor: 1
        }
    });
    const RP107 = await prisma.nodes.create({
        data: {
            name: 'RP107',
            lat: 42.092729,
            lng: -71.266276,
            connections: ["RP106", "RP108"],
            building: "20P",
            floor: 1
        }
    });
    const RP108 = await prisma.nodes.create({
        data: {
            name: 'RP108',
            lat: 42.092715,
            lng: -71.26627,
            connections: ["RP107"],
            building: "20P",
            floor: 1
        }
    });
    const RP109 = await prisma.nodes.create({
        data: {
            name: 'RP109',
            lat: 42.092589,
            lng: -71.266004,
            connections: ["RP103", "RP110", "RP111"],
            building: "20P",
            floor: 1
        }
    });
    const RP110 = await prisma.nodes.create({
        data: {
            name: 'RP110',
            lat: 42.092647,
            lng: -71.266021,
            connections: ["RP109"],
            building: "20P",
            floor: 1
        }
    });
    const RP111 = await prisma.nodes.create({
        data: {
            name: 'RP111',
            lat: 42.092627,
            lng: -71.265851,
            connections: ["OP109", "RP112"],
            building: "20P",
            floor: 1
        }
    });
    const RP112 = await prisma.nodes.create({
        data: {
            name: 'RP112',
            lat: 42.092682,
            lng: -71.265882,
            connections: ["RP111"],
            building: "20P",
            floor: 1
        }
    });

    // 22 (left) patriot place floor 1 nodes
    const LP101 = await prisma.nodes.create({
        data: {
            name: 'LP101',
            lat: 42.092573,
            lng: -71.266487,
            connections: ["LP102"],
            building: "22P",
            floor: 1
        }
    });
    const LP102 = await prisma.nodes.create({
        data: {
            name: 'LP102',
            lat: 42.092604,
            lng: -71.266569,
            connections: ["LP101", "LP103"],
            building: "22P",
            floor: 1
        }
    });
    const LP103 = await prisma.nodes.create({
        data: {
            name: 'LP103',
            lat: 42.092611,
            lng: -71.266632,
            connections: ["LP102", "LP104"],
            building: "22P",
            floor: 1
        }
    });
    const LP104 = await prisma.nodes.create({
        data: {
            name: 'LP104',
            lat: 42.092636,
            lng: -71.266663,
            connections: ["LP103", "LP105"],
            building: "22P",
            floor: 1
        }
    });
    const LP105 = await prisma.nodes.create({
        data: {
            name: 'LP105',
            lat: 42.092648,
            lng: -71.266685,
            connections: ["LP104"],
            building: "22P",
            floor: 1
        }
    });

    // 22 (left) patriot place floor 3 nodes
    const LP301 = await prisma.nodes.create({
        data: {
            name: 'LP301',
            lat: 42.092646,
            lng: -71.266696,
            connections: ["LP302"],
            building: "22P",
            floor: 3
        }
    });
    const LP302 = await prisma.nodes.create({
        data: {
            name: 'LP302',
            lat: 42.092633,
            lng: -71.26667,
            connections: ["LP301", "LP303"],
            building: "22P",
            floor: 3
        }
    });
    const LP303 = await prisma.nodes.create({
        data: {
            name: 'LP303',
            lat: 42.092545,
            lng: -71.266757,
            connections: ["LP302", "LP304"],
            building: "22P",
            floor: 3
        }
    });
    const LP304 = await prisma.nodes.create({
        data: {
            name: 'LP304',
            lat: 42.092501,
            lng: -71.266772,
            connections: ["LP303"],
            building: "22P",
            floor: 3
        }
    });

    // 22 (left) patriot place floor 4 nodes
    const LP401 = await prisma.nodes.create({
        data: {
            name: 'LP401',
            lat: 42.092646,
            lng: -71.266697,
            connections: ["LP402"],
            building: "22P",
            floor: 4
        }
    });
    const LP402 = await prisma.nodes.create({
        data: {
            name: 'LP402',
            lat: 42.092635,
            lng: -71.266674,
            connections: ["LP401", "LP403"],
            building: "22P",
            floor: 4
        }
    });
    const LP403 = await prisma.nodes.create({
        data: {
            name: 'LP403',
            lat: 42.092579,
            lng: -71.266728,
            connections: ["LP402", "LP404"],
            building: "22P",
            floor: 4
        }
    });
    const LP404 = await prisma.nodes.create({
        data: {
            name: 'LP404',
            lat: 42.092536,
            lng: -71.266726,
            connections: ["LP403"],
            building: "22P",
            floor: 4
        }
    });

    // chestnut hill floor 1 nodes
    const CH101 = await prisma.nodes.create({
        data: {
            name: 'CH101',
            lat: 42.325999,
            lng: -71.149079,
            connections: ["CH102"],
            building: "CH",
            floor: 1
        }
    });
    const CH102 = await prisma.nodes.create({
        data: {
            name: 'CH102',
            lat: 42.32599,
            lng: -71.149279,
            connections: ["CH101", "CH103"],
            building: "CH",
            floor: 1
        }
    });
    const CH103 = await prisma.nodes.create({
        data: {
            name: 'CH103',
            lat: 42.326026,
            lng: -71.149289,
            connections: ["CH102", "CH104"],
            building: "CH",
            floor: 1
        }
    });
    const CH104 = await prisma.nodes.create({
        data: {
            name: 'CH104',
            lat: 42.326047,
            lng: -71.149305,
            connections: ["CH103"],
            building: "CH",
            floor: 1
        }
    });

    // faulkner
    const FK101 = await prisma.nodes.create({
        data: {
            name: 'FK101',
            lat: 42.301253,
            lng: -71.127769,
            connections: ["FK102"],
            building: "FK",
            floor: 1
        }
    });
    const FK102 = await prisma.nodes.create({
        data: {
            name: 'FK102',
            lat: 42.301293,
            lng: -71.127881,
            connections: ["FK101", "FK103"],
            building: "FK",
            floor: 1
        }
    });
    const FK103 = await prisma.nodes.create({
        data: {
            name: 'FK103',
            lat: 42.301431,
            lng: -71.128152,
            connections: ["FK102", "FK104"],
            building: "FK",
            floor: 1
        }
    });
    const FK104 = await prisma.nodes.create({
        data: {
            name: 'FK104',
            lat: 42.301582,
            lng: -71.128014,
            connections: ["FK103", "FK105", "FK106"],
            building: "FK",
            floor: 1
        }
    });
    const FK105 = await prisma.nodes.create({
        data: {
            name: 'FK105',
            lat: 42.301572,
            lng: -71.127995,
            connections: ["FK104"],
            building: "FK",
            floor: 1
        }
    });
    const FK106 = await prisma.nodes.create({
        data: {
            name: 'FK106',
            lat: 42.301641,
            lng: -71.127962,
            connections: ["FK104", "FK107"],
            building: "FK",
            floor: 1
        }
    });
    const FK107 = await prisma.nodes.create({
        data: {
            name: 'FK107',
            lat: 42.301664,
            lng: -71.127965,
            connections: ["FK106"],
            building: "FK",
            floor: 1
        }
    });

    // belkin
    const BL101 = await prisma.nodes.create({
        data: {
            name: 'BL101',
            lat: 42.301592,
            lng: -71.127275,
            connections: ["BL102"],
            building: "BL",
            floor: 1
        }
    });
    const BL102 = await prisma.nodes.create({
        data: {
            name: 'BL102',
            lat: 42.30171,
            lng: -71.127159,
            connections: ["BL101", "BL103"],
            building: "BL",
            floor: 1
        }
    });
    const BL103 = await prisma.nodes.create({
        data: {
            name: 'BL103',
            lat: 42.301723,
            lng: -71.127184,
            connections: ["BL102"],
            building: "BL",
            floor: 1
        }
    });

    // main campus
    const BM101 = await prisma.nodes.create({
        data: {
            name: 'BM101',
            lat: 42.33539,
            lng: -71.10612,
            connections: ["BM102"],
            building: "BM",
            floor: 1
        }
    });
    const BM102 = await prisma.nodes.create({
        data: {
            name: 'BM102',
            lat: 42.33552241675074,
            lng: -71.10592994992757,
            connections: ["BM101", "BM103"],
            building: "BM",
            floor: 1
        }
    });
    const BM103 = await prisma.nodes.create({
        data: {
            name: 'BM103',
            lat: 42.33558685530109,
            lng: -71.10586960022474,
            connections: ["BM102", "BM104"],
            building: "BM",
            floor: 1
        }
    });
    const BM104 = await prisma.nodes.create({
        data: {
            name: 'BM104',
            lat: 42.33563146656642,
            lng: -71.10591989164377,
            connections: ["BM103", "BM105"],
            building: "BM",
            floor: 1
        }
    });
    const BM105 = await prisma.nodes.create({
        data: {
            name: 'BM105',
            lat: 42.33566239575315,
            lng: -71.10601292861801,
            connections: ["BM104", "BM106"],
            building: "BM",
            floor: 1
        }
    });
    const BM106 = await prisma.nodes.create({
        data: {
            name: 'BM106',
            lat: 42.33570017845923,
            lng: -71.10616073390302,
            connections: ["BM105", "BM107"],
            building: "BM",
            floor: 1
        }
    });
    const BM107 = await prisma.nodes.create({
        data: {
            name: 'BM107',
            lat: 42.33554049910423,
            lng: -71.1063442753172,
            connections: ["BM106", "BM108"],
            building: "BM",
            floor: 1
        }
    });
    const BM108 = await prisma.nodes.create({
        data: {
            name: 'BM108',
            lat: 42.336095522478,
            lng: -71.10725832214472,
            connections: ["BM107", "BM109"],
            building: "BM",
            floor: 1
        }
    });
    const BM109 = await prisma.nodes.create({
        data: {
            name: 'BM109',
            lat: 42.33579310649568,
            lng: -71.10767382170557,
            connections: ["BM108", "BM110"],
            building: "BM",
            floor: 1
        }
    });
    const BM110 = await prisma.nodes.create({
        data: {
            name: 'BM110',
            lat: 42.33581714693602,
            lng: -71.10776166405081,
            connections: ["BM109"],
            building: "BM",
            floor: 1
        }
    });
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
