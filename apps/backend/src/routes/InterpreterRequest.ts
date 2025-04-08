import express, { Router, Request, Response } from 'express';
import { Prisma } from 'database';
import PrismaClient from '../bin/prisma-client';

const router: Router = express.Router();

router.post('/', async function (req: Request, res: Response) {
    try {
        console.log('printing out requests here:');
        console.log(req.body); // recieved the submitted form
        const newDate = new Date(req.body.date);

        //const requests = await PrismaClient.interpreterRequest.findMany();
        const lang = req.body.language == 'Other' ? req.body.otherLanguage : req.body.language;
        const requests = await PrismaClient.interpreterRequest.create({
            data: {
                email: req.body.email,
                language: lang,
                room: parseInt(req.body.room),
                date: newDate,
                employeeID: parseInt(req.body.employeeID),
            },
        });
        res.status(200).json(requests); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

router.get('/', async function (req: Request, res: Response) {
    try {
        const requests = await PrismaClient.interpreterRequest.findMany({
            where: {
                employeeID: 1,
            },
        });
        console.log(requests);
        res.status(200).json(requests); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
