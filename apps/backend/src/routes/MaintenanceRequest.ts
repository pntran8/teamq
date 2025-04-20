import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      requestID,
      name,
      priority,
      location,
      status,
      date,
      comments,
      employeeID,
      equipment,
      lastFixed,
    } = req.body;

    const result = await PrismaClient.serviceRequest.upsert({
      where: {
        requestID: requestID,
      },
      update: {
        name,
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID,
        MaintenanceRequest: {
          update: {
            equipment,
            lastFixed: new Date(lastFixed),
          },
        },
      },
      create: {
        name,
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID,
        serviceRequestType: "Maintenance",
        MaintenanceRequest: {
          create: {
            equipment,
            lastFixed: new Date(lastFixed),
          },
        },
      },
      include: {
        MaintenanceRequest: true,
      },
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Maintenance Request operation failed.", error);
    res.status(400).send("Maintenance Request operation failed.");
  }
});

export default router;
