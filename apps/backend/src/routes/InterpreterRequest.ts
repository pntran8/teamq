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
      language,
      commMode,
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
        InterpreterRequest: {
          upsert: {
            update: {
              language:
                language === "Other" ? req.body.otherLanguage : language,
              commMode,
            },
            create: {
              language:
                language === "Other" ? req.body.otherLanguage : language,
              commMode,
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
        serviceRequestType: "Interpreter",
        InterpreterRequest: {
          create: {
            language: language === "Other" ? req.body.otherLanguage : language,
            commMode,
          },
        },
      },
    });

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Interpreter request failed:", error);
    res.status(400).send("Interpreter request failed");
  }
});

export default router;
