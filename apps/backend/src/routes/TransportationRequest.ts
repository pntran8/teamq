import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  const {
    requestID,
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

  try {
    let result;

    if (requestID) {
      result = await PrismaClient.serviceRequest.update({
        where: { requestID },
        data: {
          name,
          priority,
          location,
          status,
          date: new Date(date),
          comments,
          employeeID,
          TransportationRequest: {
            update: {
              method,
              numPatients: parseInt(numPatients),
            },
          },
        },
        include: { TransportationRequest: true },
      });
    } else {
      result = await PrismaClient.serviceRequest.create({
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
        include: { TransportationRequest: true },
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Transportation Request operation failed:", error);
    res.status(400).send("Transportation Request operation failed");
  }
});

export default router;
