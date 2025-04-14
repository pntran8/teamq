import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()

async function main() {
    const john = await prisma.employee.create({
        data: {
            eid: '67dase8be4d6d9e8922b654d',
            name: 'John Hall',
            dept: 'Clinical Lab',
            email: 'John@gmail.com',
            ServiceRequest: {
                create: [
                    {
                        priority: 'High',
                        location: 'Clinical Lab',
                        status: 'Unassigned',
                        date: new Date('2024-08-20 12:30:40'),
                        comments: 'New requirement for dept',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'EKG machine',
                                quantity: 1
                            }
                        }
                    },
                    {
                        priority: 'Medium',
                        location: 'Clinical Lab',
                        status: 'Unassigned',
                        date: new Date('2024-09-14 01:15:35'),
                        comments: 'Need backups',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Endoscope',
                                quantity: 3
                            }
                        }
                    },
                    {
                        priority: 'Low',
                        location: 'Clinical Lab',
                        status: 'Unassigned',
                        date: new Date('2024-08-20 12:30:40'),
                        comments: 'Interpreter needed',
                        serviceRequestType: 'Interpreter',
                        InterpreterRequest: {
                            create: {
                                language: 'Spanish',
                                commMode: 'Speaking'
                            }
                        }
                    }
                ]
            }
        }
    })

    const aman = await prisma.employee.create({
        data: {
            eid: '67aman8be4d6d9e8922b654d',
            name: 'Aman Smith',
            dept: 'Radiology',
            email: 'Aman@gmail.com',
            ServiceRequest: {
                create: [
                    {
                        priority: 'High',
                        location: 'Radiology',
                        status: 'Unassigned',
                        date: new Date('2025-03-04 04:24:01'),
                        comments: 'New wing opening',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'MRI',
                                quantity: 12
                            }
                        }
                    },
                    {
                        priority: 'Medium',
                        location: 'Radiology',
                        status: 'Unassigned',
                        date: new Date('2025-01-27 06:56:10'),
                        comments: 'One missing',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'X-ray machine',
                                quantity: 1
                            }
                        }
                    },
                    {
                        priority: 'Low',
                        location: 'Radiology',
                        status: 'Unassigned',
                        date: new Date('2024-08-20 12:30:40'),
                        comments: 'Interpreter needed',
                        serviceRequestType: 'Interpreter',
                        InterpreterRequest: {
                            create: {
                                language: 'Spanish',
                                commMode: 'Speaking'
                            }
                        }
                    }
                ]
            }
        },
    })

    const scott = await prisma.employee.create({
        data: {
            eid: '67scot8be4d6d9e8922b654d',
            name: 'Scott Lopez',
            dept: 'X-Ray',
            email: 'Scott@gmail.com',
            ServiceRequest: {
                create: [
                    {
                        priority: 'High',
                        location: 'X-Ray',
                        status: 'Unassigned',
                        date: new Date('2024-11-03 09:14:20'),
                        comments: '5 recently broken',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Lead Apron',
                                quantity: 5
                            }
                        }
                    },
                    {
                        priority: 'Medium',
                        location: 'X-Ray',
                        status: 'Unassigned',
                        date: new Date('2024-12-31 02:12:05'),
                        comments: 'Running low',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Medical Gown',
                                quantity: 10
                            }
                        }
                    },
                    {
                        priority: 'Low',
                        location: 'X-Ray',
                        status: 'Unassigned',
                        date: new Date('2024-08-20 12:30:40'),
                        comments: 'Interpreter needed',
                        serviceRequestType: 'Interpreter',
                        InterpreterRequest: {
                            create: {
                                language: 'Portuguese',
                                commMode: 'Speaking'
                            }
                        }
                    }
                ]
            }
        },
    })

    const david = await prisma.employee.create({
        data: {
            eid: '67dave8be4d6d9e8922b654d',
            name: 'David Miller',
            dept: 'ICU',
            email: 'David@gmail.com',
            ServiceRequest: {
                create: [
                    {
                        priority: 'Medium',
                        location: 'ICU',
                        status: 'Unassigned',
                        date: new Date('2025-02-10 12:36:40'),
                        comments: 'Running low',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Medical Gown',
                                quantity: 1
                            }
                        }
                    },
                    {
                        priority: 'High',
                        location: 'ICU',
                        status: 'Unassigned',
                        date: new Date('2024-06-01 08:46:14'),
                        comments: 'Told by boss',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Defibrillator',
                                quantity: 2
                            }
                        }
                    },
                    {
                        priority: 'High',
                        location: 'ICU',
                        status: 'Unassigned',
                        date: new Date('2024-06-30 02:23:10'),
                        comments: 'Urgently need more',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Ventilator',
                                quantity: 1
                            }
                        }
                    }
                ]
            }
        },
    })

    const wyatt = await prisma.employee.create({
        data: {
            eid: '67wyat8be4d6d9e8922b654d',
            name: 'Wyatt Johnson',
            dept: 'Urology',
            email: 'Wyatt@gmail.com',
            ServiceRequest: {
                create: [
                    {
                        priority: 'High',
                        location: 'Urology',
                        status: 'Unassigned',
                        date: new Date('2025-04-02 09:45:26'),
                        comments: 'Many new patients',
                        serviceRequestType: 'Equipment',
                        EquipmentRequest: {
                            create: {
                                device: 'Catheter',
                                quantity: 4
                            }
                        }
                    },
                    {
                        priority: 'Low',
                        location: 'Urology',
                        status: 'Unassigned',
                        date: new Date('2025-02-12 12:30:40'),
                        comments: 'Interpreter needed',
                        serviceRequestType: 'Interpreter',
                        InterpreterRequest: {
                            create: {
                                language: 'Mandarin',
                                commMode: 'Reading'
                            }
                        }
                    },
                    {
                        priority: 'Low',
                        location: 'Urology',
                        status: 'Unassigned',
                        date: new Date('2024-06-05 01:30:40'),
                        comments: 'Interpreter needed',
                        serviceRequestType: 'Interpreter',
                        InterpreterRequest: {
                            create: {
                                language: 'Vietnamese',
                                commMode: 'Writing'
                            }
                        }
                    }
                ]
            }
        },
    })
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
