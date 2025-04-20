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
      language,
      commMode,
      otherLanguage,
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
          InterpreterRequest: {
            update: {
              language: language === "Other" ? otherLanguage : language,
              commMode,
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
          serviceRequestType: "Interpreter",
          InterpreterRequest: {
            create: {
              language: language === "Other" ? otherLanguage : language,
              commMode,
            },
          },
        },
        include: {
          InterpreterRequest: true,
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
          serviceRequestType: "Interpreter",
          InterpreterRequest: {
            create: {
              language: language === "Other" ? otherLanguage : language,
              commMode,
            },
          },
        },
        include: {
          InterpreterRequest: true,
        },
      });
    }

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Maintenance Request operation failed.", error);
    res.status(400).send("Maintenance Request operation failed.");
  }
});

export default router;
