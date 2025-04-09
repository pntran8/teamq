import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

//Gets all employees from database
router.get('/', async function (req: Request, res: Response) {
    try {
        const employees = await PrismaClient.employee.findMany();
        console.log(employees);
        res.status(200).json(employees); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching employees:', error);
    }
});

export default router;
