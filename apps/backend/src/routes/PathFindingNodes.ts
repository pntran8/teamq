import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';
import * as fs from 'node:fs';

const router: Router = express.Router();
/*
router.post('/', async (req: Request, res: Response) => {
    try {
        const nodes = await PrismaClient.nodes.upsert({
            where: {name: req.name},
            update: {
                lat: req.lat,
                lng: req.lng,
                connections: req.connections,
            },
            create: {
                name: req.name,
                lat: req.lat,
                lng: req.lng,
                connections: req.connections,
            },
        });
    }
};
*/

//Gets info from database with the correct employee ID
router.get('/', async function (req: Request, res: Response) {
    try {
        const requests = await PrismaClient.interpreterRequest.findMany({
            where: {
                employeeID: 1, //Placeholder, will be based on login in future
            },
        });
        console.log(requests);
        res.status(200).json(requests); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
