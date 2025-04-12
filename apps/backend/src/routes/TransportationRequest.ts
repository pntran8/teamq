import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
    try {
        const { priority, location, status, date, comments, employeeID, method, numPatients } = req.body;

        const createdRequest = await PrismaClient.serviceRequest.create({
            data: {
                priority,
                location,
                status,
                date: new Date(date),
                comments,
                employeeID: parseInt(employeeID),
                TransportationRequest: {
                    create: {
                        method: method,
                        numPatients: parseInt(numPatients),
                    },
                },
            },
        });

        res.status(200).json(createdRequest);
    } catch (error) {
        console.error("Transportation Request failed:", error);
        res.status(400).send("Transportation Request failed");
    }
});
export default router;
