import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.get('/', async function (req: Request, res: Response) {
    try {
        const requests = await PrismaClient.medicalServiceRequest.findMany();
        console.log(requests);
        //res.sendStatus(200); // Otherwise say it's fine
        res.status(200).json(requests); // Otherwise say it's fine
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
