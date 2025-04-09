import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.post('/', async function (req: Request, res: Response) {
    try {
        const { requester, location, requestType, notes } = req.body;
        const createdRequest = await PrismaClient.serviceRequest.create({
            data: { requester, location, requestType, notes },
        });

        console.log(createdRequest);

        res.status(201).json(createdRequest);
    } catch (error) {
        console.error('Error creating service request:', error);

        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
