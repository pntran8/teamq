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
        employee: true,
      },
    });

    res.status(200).json(serviceRequests);
  } catch (error) {
    console.error("Error fetching service requests:", error);
    res.status(500).json({ error: "Failed to fetch service requests" });
  }
});

/*router.post("/", async (req: Request, res: Response) => {
  try {
    if (!req.body.requestID) {
      return res.status(400).json({ error: "No request with that ID" });
    }

    await PrismaClient.serviceRequest.delete({
      where: {
        requestID: Number(req.body.requestID),
      },
    });

    res.status(200).json({ message: "Request deleted successfully" });
  } catch (error) {
    console.error("Failed to delete service request:", error);
    res.status(400).json({ error: "Failed to delete service request" });
  }
});
*/
export default router;
