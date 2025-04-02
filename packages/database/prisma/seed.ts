//Run this file with yarn workspace database seed. NOT THE RUN BUTTON

import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()
async function main() {
    const john = await prisma.employee.create({
        data: {
            name: 'John Hall',
            dept: 'Endoscopy Center'
        }
    })

    const aman = await prisma.employee.create({
        data: {
            name: 'Aman Smith',
            dept: 'Radiology'
        },
    })
    console.log({ john, aman })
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