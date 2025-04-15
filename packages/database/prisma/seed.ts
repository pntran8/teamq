//Run this file with yarn workspace database seed. NOT THE RUN BUTTON
//This code seeds 5 employees and 10 service requests
import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()
async function main() {
    //Seeded info has duplicated dates. Purpose is for testing
    const john = await prisma.employee.create({
        data: {
            name: 'John Hall',
            dept: 'Clinical Lab',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'EKG machine',
                        room: 110,
                        date: new Date('2024-08-20 12:30:40'),
                        reason: 'New requirement for dept',
                        quantity: 1,
                        email: 'John@gmail.com'
                    },
                    {
                        device: 'Endoscope',
                        room: 110,
                        date: new Date('2024-09-14 01:15:35'),
                        reason: 'Need backups',
                        quantity: 3,
                        email: 'John@gmail.com'
                    },
                ],
            },
            interpreterRequest: {
                create: [
                    {
                        email: 'John@gmail.com',
                        language: 'Spanish',
                        room: 11,
                        date: new Date('2024-08-20 12:30:40'),
                    },
                ],
            }
        }
    })

    const aman = await prisma.employee.create({
        data: {
            name: 'Aman Smith',
            dept: 'Radiology',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'MRI',
                        room: 11,
                        date: new Date('2025-03-04 04:24:01'),
                        reason: 'New wing opening',
                        quantity: 12,
                        email: 'Aman@gmail.com'
                    },
                    {
                        device: 'X-ray machine',
                        room: 11,
                        date: new Date('2025-01-27 06:56:10'),
                        reason: 'One missing',
                        quantity: 1,
                        email: 'Aman@gmail.com'
                    },
                ],
            },
            interpreterRequest: {
                create: [
                    {
                        email: 'Aman@gmail.com',
                        language: 'Spanish',
                        room: 11,
                        date: new Date('2024-08-20 12:30:40'),
                    },
                ],
            }
        }
    })

    const scott = await prisma.employee.create({
        data: {
            name: 'Scott Lopez',
            dept: 'X-Ray',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Lead Apron',
                        room: 11,
                        date: new Date('2024-11-03 09:14:20'),
                        reason: '5 recently broken',
                        quantity: 5,
                        email: 'Scott@gmail.com'
                    },
                    {
                        device: 'Medical Gown',
                        room: 11,
                        date: new Date('2024-12-31 02:12:05'),
                        reason: 'Running low',
                        quantity: 10,
                        email: 'Scott@gmail.com'
                    },
                ],
            },
            interpreterRequest: {
                create: [
                    {
                        email: 'Scott@gmail.com',
                        language: 'Portuguese',
                        room: 11,
                        date: new Date('2024-08-20 12:30:40'),
                    },
                ],
            }
        }
    })

    const david = await prisma.employee.create({
        data: {
            name: 'David Miller',
            dept: 'ICU',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Medical Gown',
                        room: 11,
                        date: new Date('2025-02-10 12:36:40'),
                        reason: 'Running low',
                        quantity: 1,
                        email: 'David@gmail.com'
                    },
                    {
                        device: 'Defibrillator',
                        room: 11,
                        date: new Date('2024-06-01 08:46:14'),
                        reason: 'Told by boss',
                        quantity: 2,
                        email: 'David@gmail.com'
                    },
                    {
                        device: 'Ventilator',
                        room: 11,
                        date: new Date('2024-06-30 02:23:10'),
                        reason: 'Urgently need more',
                        quantity: 1,
                        email: 'David@gmail.com'
                    },
                ],
            }
        }
    })

    const wyatt = await prisma.employee.create({
        data: {
            name: 'Wyatt Johnson',
            dept: 'Urology',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Catheter',
                        room: 11,
                        date: new Date('2025-04-02 09:45:26'),
                        reason: 'Many new patients',
                        quantity: 4,
                        email: 'Wyatt@gmail.com'
                    },
                ],
            },
            interpreterRequest: {
                create: [
                    {
                        email: 'Wyatt@gmail.com',
                        language: 'Mandarin',
                        room: 11,
                        date: new Date('2025-02-12 12:30:40'),
                    },
                    {
                        email: 'Wyatt@gmail.com',
                        language: 'Vietnamese',
                        room: 11,
                        date: new Date('2024-06-05 01:30:40'),
                    },
                ],
            }

        }
    })

    const AA = await prisma.nodes.create({
        data: {
            name: 'AA',
            lat: 42.09247067995821,
            lng: -71.26644352342883,
            connections: ["AC"],
            building: "20P",
            floor: 1
        }
    });
    const AB = await prisma.nodes.create({
        data: {
            name: 'AB',
            lat: 42.09261043182726,
            lng: -71.26547677981229,
            connections: ["AJ"],
            building: "20P",
            floor: 1
        }
    });
    const AC = await prisma.nodes.create({
        data: {
            name: 'AC',
            lat: 42.0925305033852,
            lng: -71.26627858491139,
            connections: ["AA", "AD"],
            building: "20P",
            floor: 1
        }
    });
    const AD = await prisma.nodes.create({
        data: {
            name: 'AD',
            lat: 42.09255165104912,
            lng: -71.26618370176749,
            connections: ["AC", "AE"],
            building: "20P",
            floor: 1
        }
    });
    const AE = await prisma.nodes.create({
        data: {
            name: 'AE',
            lat: 42.09257528666518,
            lng: -71.26609284193711,
            connections: ["AD", "AF"],
            building: "20P",
            floor: 1
        }
    });
    const AF = await prisma.nodes.create({
        data: {
            name: 'AF',
            lat: 42.09259409176476,
            lng: -71.26599829406933,
            connections: ["AE", "AG"],
            building: "20P",
            floor: 1
        }
    });
    const AG = await prisma.nodes.create({
        data: {
            name: 'AG',
            lat: 42.092616732181995,
            lng: -71.2659104517241,
            connections: ["AF", "AH"],
            building: "20P",
            floor: 1
        }
    });
    const AH = await prisma.nodes.create({
        data: {
            name: 'AH',
            lat: 42.09263253940628,
            lng: -71.26584855812204,
            connections: ["AG", "AI", "AQ"],
            building: "20P",
            floor: 1
        }
    });
    const AI = await prisma.nodes.create({
        data: {
            name: 'AI',
            lat: 42.09267881538729,
            lng: -71.26587269800318,
            connections: ["AH"],
            building: "20P",
            floor: 1
        }
    });
    const AJ = await prisma.nodes.create({
        data: {
            name: 'AJ',
            lat: 42.0927529445938,
            lng: -71.26559425373968,
            connections: ["AB", "AK"],
            building: "20P",
            floor: 1
        }
    });
    const AK = await prisma.nodes.create({
        data: {
            name: 'AK',
            lat: 42.092741002422365,
            lng: -71.26563482215103,
            connections: ["AJ", "AL"],
            building: "20P",
            floor: 1
        }
    });
    const AL = await prisma.nodes.create({
        data: {
            name: 'AL',
            lat: 42.09277658013487,
            lng: -71.26566801448759,
            connections: ["AK", "AM"],
            building: "20P",
            floor: 1
        }
    });
    const AM = await prisma.nodes.create({
        data: {
            name: 'AM',
            lat: 42.092784292783186,
            lng: -71.26569885989126,
            connections: ["AL", "AN"],
            building: "20P",
            floor: 1
        }
    });
    const AN = await prisma.nodes.create({
        data: {
            name: 'AN',
            lat: 42.09275102513515,
            lng: -71.26573336770832,
            connections: ["AM", "AO"],
            building: "20P",
            floor: 1
        }
    });
    const AO = await prisma.nodes.create({
        data: {
            name: 'AO',
            lat: 42.09270698836542,
            lng: -71.26571526279747,
            connections: ["AN", "AP"],
            building: "20P",
            floor: 1
        }
    });
    const AP = await prisma.nodes.create({
        data: {
            name: 'AP',
            lat: 42.09267165940942,
            lng: -71.26569380512535,
            connections: ["AO", "AQ"],
            building: "20P",
            floor: 1
        }
    });
    const AQ = await prisma.nodes.create({
        data: {
            name: 'AQ',
            lat: 42.09265766776573,
            lng: -71.26575859305036,
            connections: ["AP", "AH"],
            building: "20P",
            floor: 1
        }
    });
    // MADE IT HAVE RANDOM LAT AND LONG FOR TESTING
    const AR = await prisma.nodes.create({
        data: {
            name: 'AR',
            lat: 0,
            lng: 0,
            connections: ["AS"],
            building: "22P",
            floor: 3
        }
    });

    //console.log({ john, aman, scott, david, wyatt }) //print seeded data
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