import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

// GET all service requests including all request types
router.get("/", async (req: Request, res: Response) => {
  try {
    const requests = await PrismaClient.serviceRequest.findMany({
      include: {
        EquipmentRequest: true,
        InterpreterRequest: true,
        TransportationRequest: true,
        MaintenanceRequest: true,
        employee: true,
      },
    });
    x;
    res.status(200).json(requests);
  } catch (error) {
    console.error("Error fetching service requests:", error);
    res.status(400).send("Error fetching service requests");
  }
});

export default router;
