import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.post('/', async function (req: Request, res: Response) {
    const data = req.body;
    try {
        for (const row of data) {
            await PrismaClient.directory.upsert({
                where: { deptName: row.deptName },
                update: {
                    building: row.building,
                    floor: row.floor,
                    room: row.room,
                },
                create: {
                    deptName: row.deptName,
                    building: row.building,
                    floor: row.floor,
                    room: row.room,
                },
            });
        }
    } catch (error) {
        console.error('Error putting csv in table:', error);
    }
});

export default router;
