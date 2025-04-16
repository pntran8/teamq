import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      name,
      priority,
      location,
      status,
      date,
      comments,
      employeeID,
      method,
      numPatients,
    } = req.body;

    const createdRequest = await PrismaClient.serviceRequest.create({
      data: {
        name,
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID,
        serviceRequestType: "Transportation",
        TransportationRequest: {
          create: {
            method,
            numPatients: parseInt(numPatients),
          },
        },
      },
      include: {
        TransportationRequest: true,
      },
    });

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Transportation Request failed:", error);
    res.status(400).send("Transportation Request failed");
  }
});

export default router;
