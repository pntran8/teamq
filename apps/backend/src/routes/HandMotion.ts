// Handmotion.ts
import express, { Request, Response } from "express";
const router = express.Router();

interface HandInfo {
  type: string;
  position: { x: number; y: number };
  closed: boolean;
  is_rotation_gesture?: boolean;
  rotation_angle?: number;
  rotation_speed?: number;
}

interface HandStateResponse {
  state: "no_hand" | "open" | "closed";
  position: { x: number; y: number };
  twoHands?: boolean;
  hands?: HandInfo[];
  zoomGesture?: boolean;
  zoomDistance?: number;
  zoomDirection?: number;
}

// this is now your one true source of persistent state:
let currentHandState: HandStateResponse = {
  state: "no_hand",
  position: { x: 0.5, y: 0.5 },
  zoomDistance: 0,
};

router.get("/state", async (_req, res: Response) => {
  try {
    const r = await fetch("http://localhost:5000/api/handstate");
    if (!r.ok) throw new Error(`Status ${r.status}`);
    const data = (await r.json()) as HandStateResponse;

    // compute zoom direction here, based on your TS-side prev state
    const prev = currentHandState.zoomDistance || 0;
    const curr = data.zoomDistance || 0;
    const delta = curr - prev;
    data.zoomDirection = Math.abs(delta) > 0.02 ? (delta > 0 ? 1 : -1) : 0;

    // now mutate _this_ TS global exactly once:
    currentHandState = data;

    res.json(currentHandState);
  } catch (e) {
    console.error("Error fetching hand state:", e);
    res.status(500).json({ error: "Failed to fetch hand state" });
  }
});

router.get("/video", (_req, res: Response) => {
  res.redirect("http://localhost:5000/video_feed");
});

export default router;