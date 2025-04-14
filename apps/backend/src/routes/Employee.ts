import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
  const { eid, name, dept, email } = req.body;

  try {
    const employee = await PrismaClient.employee.upsert({
      where: { eid },
      update: { name, dept, email },
      create: { eid, name, dept, email },
    });
    res.status(200).json(employee);
  } catch (error) {
    console.error("Error with employee:", error);
    res.status(400).send("Error with employee");
  }
});

export default router;
