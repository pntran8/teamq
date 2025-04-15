import express, { Router, Request, Response } from "express";
import PrismaClient from "../bin/prisma-client";

const router: Router = express.Router();

/*router.post("/", async (req: Request, res: Response) => {
  try {
    if (!req.body.requestID) {
      return res.status(400).json({ error: "No request with that ID" });
    }

    await PrismaClient.serviceRequest.delete({
      where: {
        requestID: Number(req.body.requestID),
      },
    });

    res.status(200).json({ message: "Request deleted successfully" });
  } catch (error) {
    console.error("Failed to delete service request:", error);
    res.status(400).json({ error: "Failed to delete service request" });
  }
});
*/
export default router;
