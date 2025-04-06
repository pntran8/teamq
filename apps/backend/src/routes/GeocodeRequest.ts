import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

//AIzaSyAnqVnE8ABiLxS4Ield7LXfXlib0ECBPcI
//https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA&key=AIzaSyAnqVnE8ABiLxS4Ield7LXfXlib0ECBPcI

const router: Router = express.Router();

router.get(
    'https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA&key=AIzaSyAnqVnE8ABiLxS4Ield7LXfXlib0ECBPcI',
    async function (req: Request, res: Response) {
        try {
            const employees = await PrismaClient.employee.findMany();
            console.log(employees);
            res.status(200).json(employees); // This must be done in one line. Doing setStatus, then Json will give an error
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    }
);

export default router;
