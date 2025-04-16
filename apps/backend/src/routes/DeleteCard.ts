import * as express from "express";
import PrismaClient from "../bin/prisma-client";

const router = express.Router();

router.post("/", async (req: express.Request, res: express.Response) => {
  const { requestID } = req.body;

  if (!requestID || isNaN(Number(requestID))) {
    res.status(400).json({ error: "Invalid or missing requestID" });
  }

  try {
    await PrismaClient.serviceRequest.delete({
      where: {
        requestID: Number(requestID),
      },
    });

    res.status(200).json({ message: "Request deleted" });
  } catch (error) {
    console.error("Error deleting service request:", error);
    res.status(400).json({ error: "Error deleting service request" });
  }
});

export default router;
