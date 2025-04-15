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

    const AA = await prisma.Nodes.create({
        data: {
            name: 'AA',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AC"]
        }
    });
    const AB = await prisma.Nodes.create({
        data: {
            name: 'AB',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AJ"]
        }
    });
    const AC = await prisma.Nodes.create({
        data: {
            name: 'AC',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AA", "AD"]
        }
    });
    const AD = await prisma.Nodes.create({
        data: {
            name: 'AD',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AC", "AE"]
        }
    });
    const AE = await prisma.Nodes.create({
        data: {
            name: 'AE',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AD", "AF"]
        }
    });
    const AF = await prisma.Nodes.create({
        data: {
            name: 'AF',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AE", "AG"]
        }
    });
    const AG = await prisma.Nodes.create({
        data: {
            name: 'AG',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AF", "AH"]
        }
    });
    const AH = await prisma.Nodes.create({
        data: {
            name: 'AH',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AG", "AI", "AQ"]
        }
    });
    const AI = await prisma.Nodes.create({
        data: {
            name: 'AI',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AH"]
        }
    });
    const AJ = await prisma.Nodes.create({
        data: {
            name: 'AJ',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AB", "AK"]
        }
    });
    const AK = await prisma.Nodes.create({
        data: {
            name: 'AK',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AJ", "AL"]
        }
    });
    const AL = await prisma.Nodes.create({
        data: {
            name: 'AL',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AK", "AM"]
        }
    });
    const AM = await prisma.Nodes.create({
        data: {
            name: 'AM',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AL", "AN"]
        }
    });
    const AN = await prisma.Nodes.create({
        data: {
            name: 'AN',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AM", "AO"]
        }
    });
    const AO = await prisma.Nodes.create({
        data: {
            name: 'AO',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AM", "AO"]
        }
    });
    const AP = await prisma.Nodes.create({
        data: {
            name: 'AP',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AO", "AQ"]
        }
    });
    const AQ = await prisma.Nodes.create({
        data: {
            name: 'AQ',
            x: 42.092763804985374,
            y: -71.26640041005581,
            connections: ["AP", "AH"]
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