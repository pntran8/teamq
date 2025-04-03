import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.get('/', async function (req: Request, res: Response) {
    const assigned = await PrismaClient.$queryRaw`
    SELECT * 
    FROM "Employee" 
    FULL JOIN "MedicalServiceRequest" 
    ON "Employee"."eid" = "MedicalServiceRequest"."employeeId";
  `;

    console.log(assigned);

    res.sendStatus(200); // Otherwise say it's fine
});

export default router;
