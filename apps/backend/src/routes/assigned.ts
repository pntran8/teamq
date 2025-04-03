import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.get('/', async function (req: Request, res: Response) {
    const assigned = await PrismaClient.employee.findMany({
        relationLoadStrategy: 'join',
        include: {
            requests: true,
        },
    });
    console.log(JSON.stringify(assigned, null, 2));
    res.status(200).json(assigned); // Otherwise say it's fine
});

export default router;
