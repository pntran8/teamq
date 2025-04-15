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
      language,
      commMode,
      otherLanguage,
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

    res.status(200).json(createdRequest);
  } catch (error) {
    console.error("Interpreter request failed:", error);
    res.status(400).send("Interpreter request failed");
  }
});

export default router;
