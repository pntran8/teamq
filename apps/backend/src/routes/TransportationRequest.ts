import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      priority,
      location,
      status,
      date,
      comments,
      employeeID,
      method,
      numPatients,
    } = req.body;

    const createdRequest = await PrismaClient.serviceRequest.upsert({
      where: {
        requestID: parseInt(req.body.requestID) || 0,
      },
      update: {
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID: parseInt(employeeID),
        TransportationRequest: {
          upsert: {
            update: {
              method: method,
              numPatients: parseInt(numPatients),
            },
            create: {
              method: method,
              numPatients: parseInt(numPatients),
            },
          },
        },
      },
      create: {
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID: parseInt(employeeID),
        serviceRequestType: "Transportation",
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
