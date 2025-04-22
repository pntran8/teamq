import express, { Router, Request, Response } from "express";
import { Prisma } from "database";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

router.post("/", async (req: Request, res: Response) => {
    const {
        name,
        comment
    } = req.body;

    try {
        const message = await PrismaClient.messages.create({
            data: {
                name,
                comment,
            }
        });

        res.status(200).json(message);
    } catch (error) {
        console.error("Message POST failed.", error);
        res.status(400).send("Maintenance POST failed.");
    }
});

router.get("/", async (req: Request, res: Response) => {
    try {
        const messages = await PrismaClient.messages.findMany({
        });

        res.status(200).json(messages);
    } catch (error) {
        console.error("Message POST failed.", error);
        res.status(400).send("Maintenance POST failed.");
    }
});

export default router;
