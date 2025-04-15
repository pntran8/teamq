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
        const requests = await PrismaClient.nodes.findMany();
        console.log(requests);
        res.status(200).json(requests);
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
