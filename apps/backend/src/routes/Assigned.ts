import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

//Gets all employees and their requests from database
router.get('/', async function (req: Request, res: Response) {
    try {
        const assigned = await PrismaClient.employee.findMany({
            relationLoadStrategy: 'join',
            include: {
                medicalServiceRequest: true, //This joins the 2 tables and shows the employees with their requests
                interpreterRequest: true,
            },
        });
        console.log(JSON.stringify(assigned, null, 2));
        res.status(200).json(assigned); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
