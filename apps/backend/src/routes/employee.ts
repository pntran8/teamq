import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.get('/', async function (req: Request, res: Response) {
    try {
        const employees = await PrismaClient.employee.findMany();
        console.log(employees);
        res.status(200).json(employees); // Otherwise say it's fine
        //res.sendStatus(200); // Otherwise say it's fine
    } catch (error) {
        console.error('Error fetching employees:', error);
    }
});

export default router;
