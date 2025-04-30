// HandMotion.ts
import express, { Request, Response } from "express";
const router = express.Router();

interface MotionResponse { result: string; }
interface HandStateResponse {
  state: "no_hand" | "open" | "closed";
  position: { x: number; y: number };
  twoHands?: boolean;
  hands?: { type: string; position: { x: number; y: number }; closed: boolean; }[];
  zoomGesture?: boolean;
  zoomDistance?: number;
}

let currentHandState: HandStateResponse = {
  state: "no_hand",
  position: { x: 0.5, y: 0.5 },
};

router.post("/", async (req: Request, res: Response) => {
  const motion = req.body.motion || "none";
  try {
    const flaskRes = await fetch("http://localhost:5000/api/handmotion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motion }),
    });
    if (!flaskRes.ok) throw new Error(`Status ${flaskRes.status}`);
    const data = (await flaskRes.json()) as MotionResponse;
    res.json(data);
  } catch (err) {
    console.error("Error calling Flask /handmotion:", err);
    res.status(500).json({ error: "Failed to fetch motion" });
  }
});

router.get("/state", async (_req: Request, res: Response) => {
  try {
    const flaskRes = await fetch("http://localhost:5000/api/handstate");
    if (!flaskRes.ok) throw new Error(`Status ${flaskRes.status}`);
    const data = (await flaskRes.json()) as HandStateResponse;
    currentHandState = data;
    res.json(currentHandState);
  } catch (err) {
    console.error("Error getting hand state from Flask:", err);
    res.status(500).json({ error: "Failed to fetch hand state" });
  }
});

router.get("/video", (_req, res) => {
  res.redirect("http://localhost:5000/video_feed");
});

export default router;
