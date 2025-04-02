import { PrismaClient } from '../../../packages/database/.prisma/client'
const prisma = new PrismaClient()

async function main() {
  await prisma.$connect()
  console.log(await prisma.user.count())
}

main().catch(console.error)
