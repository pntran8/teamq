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
      equipment,
      lastFixed,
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

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Maintenance Request failed.", error);
    res.status(400).send("Maintenance Request failed.");
  }
});

export default router;
