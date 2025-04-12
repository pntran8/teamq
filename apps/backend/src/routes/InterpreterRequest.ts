import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { priority, location, status, date, comments, employeeID, language, commMode } = req.body;

    const createdRequest = await PrismaClient.serviceRequest.create({
      data: {
        priority,
        location,
        status,
        date: new Date(date),
        comments,
        employeeID: parseInt(employeeID),
        interpreterRequest: {
          create: {
            language: language === "Other" ? req.body.otherLanguage : language,
            commMode, // Should be String in form Speaking, Reading, .etc
          },
        },
      },
    });

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Error creating interpreter request:", error);
    res.status(500).send("Error creating interpreter request");
  }
});

router.get("/", async (req: Request, res: Response) => {
  try {
    const requests = await PrismaClient.serviceRequest.findMany({
      where: {
        interpreterRequest: {
          is: {},
        },
        employeeID: 1, // to be dynamically set later
      },
      include: {
        interpreterRequest: true,
      },
    });

    res.status(200).json(requests);
  } catch (error) {
    console.error("Error fetching interpreter requests:", error);
    res.status(500).send("Error fetching interpreter requests");
  }
});

export default router;
