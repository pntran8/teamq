import express, { Router, Request, Response } from "express";
import { Prisma } from "database";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.get("/", async function (req: Request, res: Response) {
  const userID = req.query.userID as string;
  const isAdmin = req.query.isAdmin === "true";

  try {
    let assigned: number;
    let total: number;

    if (isAdmin) {
      assigned = await PrismaClient.serviceRequest.count({
        where: { status: "Assigned" },
      });
      total = await PrismaClient.serviceRequest.count();
    } else {
      if (!userID) {
        res.status(400).json({ error: "No UserID found" });
      }
      assigned = await PrismaClient.serviceRequest.count({
        where: {
          employeeID: userID,
          status: "Assigned",
        },
      });

      total = await PrismaClient.serviceRequest.count({
        where: {
          employeeID: userID,
        },
      });
    }

    res.status(200).json({
      assignedRequests: assigned,
      totalRequests: total,
    });
  } catch (error) {
    console.error("Error getting stats:", error);
    res.status(400).json({ error: "Error getting stats" });
  }
});

export default router;
