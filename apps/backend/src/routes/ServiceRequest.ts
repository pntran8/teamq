import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const isAdmin = req.query.isAdmin === "true";
    const eid = req.query.eid as string;

    const serviceRequests = await PrismaClient.serviceRequest.findMany({
      where: isAdmin ? {} : { employeeID: eid },
      include: {
        EquipmentRequest: true,
        InterpreterRequest: true,
        TransportationRequest: true,
        MaintenanceRequest: true,
        SanitationRequest: true,
        employee: true,
      },
    });

    res.status(200).json(serviceRequests);
  } catch (error) {
    console.error("Error getting service requests:", error);
    res.status(400).json({ error: "Service Requests Failed" });
  }
});

export default router;
