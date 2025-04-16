import { PrismaClient } from '../.prisma/client'
const prisma = new PrismaClient()

async function main() {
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
