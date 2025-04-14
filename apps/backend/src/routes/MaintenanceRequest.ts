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
      equipment,
      lastFixed,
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
        MaintenanceRequest: {
          upsert: {
            update: {
              equipment: equipment,
              lastFixed: new Date(lastFixed),
            },
            create: {
              equipment: equipment,
              lastFixed: new Date(lastFixed),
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
        serviceRequestType: "Maintenance",
        MaintenanceRequest: {
          create: {
            equipment: equipment,
            lastFixed: new Date(lastFixed),
          },
        },
      },
    });

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Maintenance Request failed.", error);
    res.status(400).send("Maintenance Request failed.");
  }
});

export default router;
