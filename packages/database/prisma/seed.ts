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
            lat: 42.092474372300536,
            lng: -71.26643009047065,
            connections: ["RP102"],
            building: "20P",
            floor: 1
        }
    });
    const RP102 = await prisma.nodes.create({
        data: {
            name: 'RP102',
            lat: 42.09252541387966,
            lng: -71.26629677571286,
            connections: ["RP101", "RP103"],
            building: "20P",
            floor: 1
        }
    });
    const RP103 = await prisma.nodes.create({
        data: {
            name: 'RP103',
            lat: 42.0925433271969,
            lng: -71.26622837938298,
            connections: ["RP102", "RP104", "RP109"],
            building: "20P",
            floor: 1
        }
    });
    const RP104 = await prisma.nodes.create({
        data: {
            name: 'RP104',
            lat: 42.09266921786692,
            lng: -71.26628939963807,
            connections: ["RP103", "RP105", "RP106"],
            building: "20P",
            floor: 1
        }
    });
    const RP105 = await prisma.nodes.create({
        data: {
            name: 'RP105',
            lat: 42.092655247871484,
            lng: -71.26633990910344,
            connections: ["RP104"],
            building: "20P",
            floor: 1
        }
    });
    const RP106 = await prisma.nodes.create({
        data: {
            name: 'RP106',
            lat: 42.09271894603316,
            lng: -71.26630643846073,
            connections: ["RP104", "RP107"],
            building: "20P",
            floor: 1
        }
    });
    const RP107 = await prisma.nodes.create({
        data: {
            name: 'RP107',
            lat: 42.09272840025571,
            lng: -71.26626419366875,
            connections: ["RP106", "RP108"],
            building: "20P",
            floor: 1
        }
    });
    const RP108 = await prisma.nodes.create({
        data: {
            name: 'RP108',
            lat: 42.092693071311615,
            lng: -71.26624675931015,
            connections: ["RP107"],
            building: "20P",
            floor: 1
        }
    });
    const RP109 = await prisma.nodes.create({
        data: {
            name: 'RP109',
            lat: 42.09260051933668,
            lng: -71.26598993779697,
            connections: ["RP103", "RP110", "RP111"],
            building: "20P",
            floor: 1
        }
    });
    const RP110 = await prisma.nodes.create({
        data: {
            name: 'RP110',
            lat: 42.09264928329729,
            lng: -71.2660127365736,
            connections: ["RP109"],
            building: "20P",
            floor: 1
        }
    });
    const RP111 = await prisma.nodes.create({
        data: {
            name: 'RP111',
            lat: 42.09263236519274,
            lng: -71.26584969175022,
            connections: ["OP109", "RP112"],
            building: "20P",
            floor: 1
        }
    });
    const RP112 = await prisma.nodes.create({
        data: {
            name: 'RP112',
            lat: 42.09267565562773,
            lng: -71.26586846721332,
            connections: ["RP111"],
            building: "20P",
            floor: 1
        }
    });

    // 22 (left) patriot place floor 1 nodes
    const LP101 = await prisma.nodes.create({
        data: {
            name: 'LP101',
            lat: 42.09257254793583,
            lng: -71.26648736208078,
            connections: ["LP102"],
            building: "22P",
            floor: 1
        }
    });
    const LP102 = await prisma.nodes.create({
        data: {
            name: 'LP102',
            lat: 42.0926083996821,
            lng: -71.26657915239753,
            connections: ["LP101", "LP103"],
            building: "22P",
            floor: 1
        }
    });
    const LP103 = await prisma.nodes.create({
        data: {
            name: 'LP103',
            lat: 42.09263211246895,
            lng: -71.26666821069813,
            connections: ["LP102", "LP104"],
            building: "22P",
            floor: 1
        }
    });
    const LP104 = await prisma.nodes.create({
        data: {
            name: 'LP104',
            lat: 42.09257837257729,
            lng: -71.26673325426674,
            connections: ["LP103", "LP105"],
            building: "22P",
            floor: 1
        }
    });
    const LP105 = await prisma.nodes.create({
        data: {
            name: 'LP105',
            lat: 42.09259066359814,
            lng: -71.26675506582397,
            connections: ["LP104"],
            building: "22P",
            floor: 1
        }
    });

    // 22 (left) patriot place floor 3 nodes
    const LP301 = await prisma.nodes.create({
        data: {
            name: 'LP301',
            lat: 42.09260820101926,
            lng: -71.26677863888933,
            connections: ["LP302"],
            building: "22P",
            floor: 3
        }
    });
    const LP302 = await prisma.nodes.create({
        data: {
            name: 'LP302',
            lat: 42.09259656981534,
            lng: -71.26675148152306,
            connections: ["LP301", "LP303"],
            building: "22P",
            floor: 3
        }
    });
    const LP303 = await prisma.nodes.create({
        data: {
            name: 'LP303',
            lat: 42.09256248477766,
            lng: -71.26679137938216,
            connections: ["LP302", "LP304"],
            building: "22P",
            floor: 3
        }
    });
    const LP304 = await prisma.nodes.create({
        data: {
            name: 'LP304',
            lat: 42.09251670630408,
            lng: -71.26680680208399,
            connections: ["LP303"],
            building: "22P",
            floor: 3
        }
    });

    // 22 (left) patriot place floor 4 nodes
    const LP401 = await prisma.nodes.create({
        data: {
            name: 'LP401',
            lat: 42.09260238235337,
            lng: -71.26684869704575,
            connections: ["LP402"],
            building: "22P",
            floor: 4
        }
    });
    const LP402 = await prisma.nodes.create({
        data: {
            name: 'LP402',
            lat: 42.092621290831815,
            lng: -71.26681919274658,
            connections: ["LP401", "LP403"],
            building: "22P",
            floor: 4
        }
    });
    const LP403 = await prisma.nodes.create({
        data: {
            name: 'LP403',
            lat: 42.09260934863558,
            lng: -71.26680041728348,
            connections: ["LP402"],
            building: "22P",
            floor: 4
        }
    });

    // chestnut hill floor 1 nodes
    const CH101 = await prisma.nodes.create({
        data: {
            name: 'CH101',
            lat: 42.32599867704418,
            lng: -71.1490826027019,
            connections: ["CH102"],
            building: "CH",
            floor: 1
        }
    });
    const CH102 = await prisma.nodes.create({
        data: {
            name: 'CH102',
            lat: 42.325983560605955,
            lng: -71.1492827683191,
            connections: ["CH101", "CH103"],
            building: "CH",
            floor: 1
        }
    });
    const CH103 = await prisma.nodes.create({
        data: {
            name: 'CH103',
            lat: 42.326022229607865,
            lng: -71.14928209776684,
            connections: ["CH102", "CH104"],
            building: "CH",
            floor: 1
        }
    });
    const CH104 = await prisma.nodes.create({
        data: {
            name: 'CH104',
            lat: 42.32604119228281,
            lng: -71.14930221433445,
            connections: ["CH103"],
            building: "CH",
            floor: 1
        }
    });

    //faulkner
    const FK101 = await prisma.nodes.create({
        data: {
            name: 'FK101',
            lat: 42.30125346053975,
            lng: -71.12776942875735,
            connections: ["FK102"],
            building: "FK",
            floor: 1
        }
    });
    const FK102 = await prisma.nodes.create({
        data: {
            name: 'FK102',
            lat: 42.30130404756474,
            lng: -71.12785660055033,
            connections: ["FK101", "FK103"],
            building: "FK",
            floor: 1
        }
    });
    const FK103 = await prisma.nodes.create({
        data: {
            name: 'FK103',
            lat: 42.30144963881766,
            lng: -71.12814002973101,
            connections: ["FK102", "FK104"],
            building: "FK",
            floor: 1
        }
    });
    const FK104 = await prisma.nodes.create({
        data: {
            name: 'FK104',
            lat: 42.30159326797324,
            lng: -71.12800323707125,
            connections: ["FK103", "FK105", "FK106"],
            building: "FK",
            floor: 1
        }
    });
    const FK105 = await prisma.nodes.create({
        data: {
            name: 'FK105',
            lat: 42.3015833489975,
            lng: -71.12798177939914,
            connections: ["FK104"],
            building: "FK",
            floor: 1
        }
    });
    const FK106 = await prisma.nodes.create({
        data: {
            name: 'FK106',
            lat: 42.30166468455247, 
            lng: -71.1279402051594,
            connections: ["FK104", "FK107"],
            building: "FK",
            floor: 1
        }
    });
    const FK107 = await prisma.nodes.create({
        data: {
            name: 'FK107',
            lat: 42.30167857110013,
            lng: -71.12797105056308,
            connections: ["FK106"],
            building: "FK",
            floor: 1
        }
    });

    //belkin
    const BL101 = await prisma.nodes.create({
        data: {
            name: 'BL101',
            lat: 42.30159166711987,
            lng: -71.12727454922997,
            connections: ["BL102"],
            building: "BL",
            floor: 1
        }
    });
    const BL102 = await prisma.nodes.create({
        data: {
            name: 'BL102',
            lat: 42.3016863330766,
            lng: -71.12717617525398,
            connections: ["BL101", "BL103"],
            building: "BL",
            floor: 1
        }
    });
    const BL103 = await prisma.nodes.create({
        data: {
            name: 'BL103',
            lat: 42.30170964262899,
            lng: -71.12715337647735,
            connections: ["BL102", "BL104"],
            building: "BL",
            floor: 1
        }
    });
    const BL104 = await prisma.nodes.create({
        data: {
            name: 'BL104',
            lat: 42.30172253727128,
            lng: -71.12718288077652,
            connections: ["BL103"],
            building: "BL",
            floor: 1
        }
    });

    //main campus
    const BM101 = await prisma.nodes.create({
        data: {
            name: 'BM101',
            lat: 42.335390,
            lng: -71.106120,
            connections: ["BM102"],
            building: "BM",
            floor: 1
        }
    });
    const BM102 = await prisma.nodes.create({
        data: {
            name: 'BM102',
            lat: 42.33552030176575,
            lng: -71.10602032293693,
            connections: ["BM101", "BM103"],
            building: "BM",
            floor: 1
        }
    });
    const BM103 = await prisma.nodes.create({
        data: {
            name: 'BM103',
            lat: 42.33558374895639,
            lng: -71.10594991495029,
            connections: ["BM102", "BM104"],
            building: "BM",
            floor: 1
        }
    });
    const BM104 = await prisma.nodes.create({
        data: {
            name: 'BM104',
            lat: 42.33562836022395,
            lng: -71.10601093520538,
            connections: ["BM103", "BM105"],
            building: "BM",
            floor: 1
        }
    });
    const BM105 = await prisma.nodes.create({
        data: {
            name: 'BM105',
            lat: 42.33566579772206,
            lng: -71.10613661907189,
            connections: ["BM104", "BM106"],
            building: "BM",
            floor: 1
        }
    });
    const BM106 = await prisma.nodes.create({
        data: {
            name: 'BM106',
            lat: 42.33569950397207,
            lng: -71.10624650171836,
            connections: ["BM105", "BM107"],
            building: "BM",
            floor: 1
        }
    });
    const BM107 = await prisma.nodes.create({
        data: {
            name: 'BM107',
            lat: 42.33554193518437,
            lng: -71.10642897924528,
            connections: ["BM106", "BM108"],
            building: "BM",
            floor: 1
        }
    });
    const BM108 = await prisma.nodes.create({
        data: {
            name: 'BM108',
            lat: 42.33612914267184,
            lng: -71.1073658866743,
            connections: ["BM107", "BM109"],
            building: "BM",
            floor: 1
        }
    });
    const BM109 = await prisma.nodes.create({
        data: {
            name: 'BM109',
            lat: 42.33582154826964,
            lng: -71.10775377364612,
            connections: ["BM108", "BM110"],
            building: "BM",
            floor: 1
        }
    });
    const BM110 = await prisma.nodes.create({
        data: {
            name: 'BM110',
            lat: 42.33585542940397,
            lng: -71.10784991716221,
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
