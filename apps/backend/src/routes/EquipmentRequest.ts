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
      device,
      quantity,
    } = req.body;

    let createdRequest;

    if (requestID) {
      createdRequest = await PrismaClient.serviceRequest.upsert({
        where: {
          requestID,
        },
        update: {
          name,
          priority,
          location,
          status,
          date: new Date(date),
          comments,
          employeeID,
          EquipmentRequest: {
            update: {
              device,
              quantity: parseInt(quantity),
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
    } else {
      createdRequest = await PrismaClient.serviceRequest.create({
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
    }
    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Equipment Request failed.", error);
    res.status(400).send("Equipment Request failed.");
  }
});

export default router;
