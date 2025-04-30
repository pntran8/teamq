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
    cleaningType,
    areaType,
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
          SanitationRequest: {
            update: {
              cleaningType,
              areaType,
            },
          },
        },
        include: { SanitationRequest: true },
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
          serviceRequestType: "Sanitation",
          SanitationRequest: {
            create: {
              cleaningType,
              areaType,
            },
          },
        },
        include: { SanitationRequest: true },
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Sanitation Request failed.", error);
    res.status(400).send("Sanitation Request failed.");
  }
});

export default router;
