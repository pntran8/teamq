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
      device,
      quantity,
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
        serviceRequestType: "Equipment",
        EquipmentRequest: {
          create: {
            device,
            quantity: parseInt(quantity),
          },
        },
      },
      include: {
        EquipmentRequest: true,
      },
    });

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Equipment Request failed.", error);
    res.status(400).send("Equipment Request failed.");
  }
});

export default router;
