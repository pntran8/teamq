import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  const { eid, dept, email } = req.body;

  try {
    const employee = await PrismaClient.employee.upsert({
      where: { eid },
      update: { dept, email },
      create: { eid, dept, email },
    });
    res.status(200).json(employee);
  } catch (error) {
    console.error("Error with employee:", error);
    res.status(400).send("Error with employee");
  }
});

router.get("/", async (req: Request, res: Response) => {
  try {
    const getEmps = await PrismaClient.employee.findMany({
      select: {
        eid: true,
        dept: true,
        email: true,
      },
    });

    res.status(200).json(getEmps);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

export default router;
