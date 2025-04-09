import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';
import { Parser } from 'json2csv';

const router: Router = express.Router();

//Imports CSV data to database
router.post('/', async function (req: Request, res: Response) {
    const data = req.body;
    try {
        for (const row of data) {
            //Upsert checks if record exists, updates if it does and creates it if it doesn't
            await PrismaClient.directory.upsert({
                where: { deptName: row.deptName },
                update: {
                    building: row.building,
                    floor: parseInt(row.floor),
                    room: parseInt(row.room),
                },
                create: {
                    deptName: row.deptName,
                    building: row.building,
                    floor: parseInt(row.floor),
                    room: parseInt(row.room),
                },
            });
        }
        res.status(200).json({ message: 'CSV data imported to database.' });
    } catch (error) {
        res.status(200).json({ message: 'CSV import failed.' });
        console.error('Error putting csv in table:', error);
    }
});

//Exports CSV of directory database
router.get('/', async function (req: Request, res: Response) {
    try {
        const directory = await PrismaClient.directory.findMany();
        if (!directory || directory.length === 0) {
            res.status(404).send('Directory empty.');
        } else {
            //Remap the headers that were mapped in AdminPage.tsx earlier
            const headerMap: { [key: string]: string } = {
                deptName: 'Department/Service',
                building: 'Building',
                floor: 'Floor',
                room: 'RoomNumber',
            };
            const fixedDirectory = directory.map((row) => {
                const fixedRow: { [key: string]: string } = {};
                Object.keys(row).forEach((key) => {
                    const fixedKey = headerMap[key] || key;
                    fixedRow[fixedKey] = row[key as keyof typeof row] as string;
                });
                return fixedRow;
            });
            //Parses database into csv
            const customStringFormatter = (value: string | null | undefined) => {
                return value == null ? '' : String(value); // Otherwise quotes around strings
            };
            const json2csvParser = new Parser({
                quote: '', //Otherwise quotes are put around strings
                formatters: { string: customStringFormatter },
                delimiter: ',', // optional: tab-separated
            });
            const csvData = json2csvParser.parse(fixedDirectory);
            res.header('Content-Type', 'text/csv');
            res.attachment('PatriotPlaceDirectory.csv');
            res.send(csvData);
        }
    } catch (error) {
        console.error('Error exporting directory:', error);
        res.status(500).send('Error Exporting CSV.');
    }
});

export default router;
