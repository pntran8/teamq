import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

//Gets info from database
router.get('/', async function (req: Request, res: Response) {
    try {
        const requests = await PrismaClient.medicalServiceRequest.findMany();
        console.log(requests);
        res.status(200).json(requests); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
