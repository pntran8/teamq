import express, { Request, Response } from "express";
const router = express.Router();

interface MotionResponse {
  result: string;
}
interface HandStateResponse {
  state: "no_hand" | "open" | "closed";
  position: { x: number; y: number };
  twoHands?: boolean;
  hands?: {
    type: string;
    position: { x: number; y: number };
    closed: boolean;
  }[];
  zoomGesture?: boolean;
  zoomDistance?: number;
  zoomDirection?: number;
}

// keeps the last state (AND the last zoomDistance)
let currentHandState: HandStateResponse = {
  state: "no_hand",
  position: { x: 0.5, y: 0.5 },
  zoomDistance: 0,
};

router.post("/", async (req: Request, res: Response) => {
  const motion = req.body.motion || "none";
  try {
    const r = await fetch("http://localhost:5000/api/handmotion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motion }),
    });
    if (!r.ok) throw new Error(`Status ${r.status}`);
    const data = (await r.json()) as MotionResponse;
    res.json(data);
  } catch (e) {
    console.error("Flask /handmotion error:", e);
    res.status(500).json({ error: "Failed to fetch motion" });
  }
});

router.get("/state", async (_req, res) => {
  try {
    const r = await fetch("http://localhost:5000/api/handstate");
    if (!r.ok) throw new Error(`Status ${r.status}`);
    const data = (await r.json()) as HandStateResponse;

    // compute zoomdirection
    const prev = currentHandState.zoomDistance || 0;
    const curr = data.zoomDistance || 0;
    const delta = curr - prev;
    let dir = 0;
    if (Math.abs(delta) > 0.02) dir = delta > 0 ? 1 : -1;

    data.zoomDirection = dir;
    currentHandState = data;
    res.json(currentHandState);
  } catch (e) {
    console.error("Error fetching handstate:", e);
    res.status(500).json({ error: "Failed to fetch hand state" });
  }
});

router.get("/video", (_req, res) => {
  res.redirect("http://localhost:5000/video_feed");
});

export default router;
