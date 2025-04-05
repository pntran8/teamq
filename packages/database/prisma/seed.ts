//Run this file with yarn workspace database seed. NOT THE RUN BUTTON
//This code seeds 5 employees and 10 service requests
import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()
async function main() {
    const john = await prisma.employee.create({
        data: {
            name: 'John Hall',
            dept: 'Endoscopy Center',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'EKG machine',
                        location: 'Endoscopy Center',
                        date: new Date('2024-08-20 12:30:40'),
                        reason: 'New requirement for dept',
                        quantity: 1,
                        email: 'John@gmail.com'
                    },
                    {
                        device: 'Endoscope',
                        location: 'Endoscopy Center',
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
                        location: 'Endoscopy Center',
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
                        location: 'Radiology',
                        date: new Date('2025-03-04 04:24:01'),
                        reason: 'New wing opening',
                        quantity: 12,
                        email: 'Aman@gmail.com'
                    },
                    {
                        device: 'X-ray machine',
                        location: 'Radiology',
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
                        location: 'Radiology',
                        date: new Date('2024-08-20 12:30:40'),
                    },
                ],
            }
        },
    })

    const scott = await prisma.employee.create({
        data: {
            name: 'Scott Lopez',
            dept: 'X-Ray',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Lead Apron',
                        location: 'X-Ray',
                        date: new Date('2024-11-03 09:14:20'),
                        reason: '5 recently broken',
                        quantity: 5,
                        email: 'Scott@gmail.com'
                    },
                    {
                        device: 'Medical Gown',
                        location: 'X-Ray',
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
                        location: 'X-Ray',
                        date: new Date('2024-08-20 12:30:40'),
                    },
                ],
            }
        },
    })

    const david = await prisma.employee.create({
        data: {
            name: 'David Miller',
            dept: 'ICU',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Medical Gown',
                        location: 'ICU',
                        date: new Date('2025-02-10 12:36:40'),
                        reason: 'Running low',
                        quantity: 1,
                        email: 'David@gmail.com'
                    },
                    {
                        device: 'Defibrillator',
                        location: 'ICU',
                        date: new Date('2024-06-01 08:46:14'),
                        reason: 'Told by boss',
                        quantity: 2,
                        email: 'David@gmail.com'
                    },
                    {
                        device: 'Ventilator',
                        location: 'ICU',
                        date: new Date('2024-06-30 02:23:10'),
                        reason: 'Urgently need more',
                        quantity: 1,
                        email: 'David@gmail.com'
                    },
                ],
            }
        },
    })

    const wyatt = await prisma.employee.create({
        data: {
            name: 'Wyatt Johnson',
            dept: 'Urology',
            medicalServiceRequest: {
                create: [
                    {
                        device: 'Catheter',
                        location: 'Urology',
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
                        location: 'Urology',
                        date: new Date('2025-02-12 12:30:40'),
                    },
                    {
                        email: 'Wyatt@gmail.com',
                        language: 'Vietnamese',
                        location: 'Urology',
                        date: new Date('2024-06-05 01:30:40'),
                    },
                ],
            }

        },
    })

    console.log({ john, aman, scott, david, wyatt }) //print seeded data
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