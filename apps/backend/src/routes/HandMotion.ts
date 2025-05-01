import express, { Request, Response } from "express";
import { Server as SocketIOServer } from "socket.io";
import { createServer } from "http";
import fetch from "node-fetch";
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
  rotationGesture?: boolean;
  rotationAngle?: number;
  rotationSpeed?: number;
}

// This is still needed for HTTP fallback
let currentHandState: HandStateResponse = {
  state: "no_hand",
  position: { x: 0.5, y: 0.5 },
  zoomDistance: 0,
};

// Setup WebSocket server when this module is imported
export const setupWebSockets = (httpServer: any) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: ["http://localhost:3000", "http://localhost:3001"],
      methods: ["GET", "POST"],
    }
  });

  // Connect to the Flask WebSocket server and relay messages
  io.on("connection", (socket) => {
    console.log("Client connected to Express WebSocket");

    // Forward requests to Flask WebSocket server
    socket.on("start_tracking", () => {
      console.log("Forwarding start_tracking request to Flask");
      fetch("http://localhost:5000/api/handstate")
          .then(res => res.json())
          .then(data => {
            // Connect to Flask WebSocket
            const flaskSocket = require("socket.io-client")("http://localhost:5000");

            flaskSocket.on("connect", () => {
              console.log("Connected to Flask WebSocket server");
              flaskSocket.emit("start_tracking");
            });

            // Relay hand state updates from Flask to client
            flaskSocket.on("hand_state_update", (data: HandStateResponse) => {
              // Compute zoom direction if not provided by Flask
              const prev = currentHandState.zoomDistance || 0;
              const curr = data.zoomDistance || 0;
              const delta = curr - prev;

              if (!data.zoomDirection) {
                data.zoomDirection = Math.abs(delta) > 0.02 ? (delta > 0 ? 1 : -1) : 0;
              }

              // Update the current state
              currentHandState = data;

              // Forward to the client
              socket.emit("hand_state_update", data);
            });

            // Handle client disconnect
            socket.on("disconnect", () => {
              console.log("Client disconnected, cleaning up Flask connection");
              flaskSocket.emit("stop_tracking");
              flaskSocket.disconnect();
            });

            // Forward stop tracking request
            socket.on("stop_tracking", () => {
              console.log("Stopping tracking");
              flaskSocket.emit("stop_tracking");
            });
          })
          .catch(err => {
            console.error("Error connecting to Flask server:", err);
            socket.emit("error", { message: "Failed to connect to hand tracking server" });
          });
    });
  });

  return io;
};

// HTTP fallback routes
router.get("/state", async (_req, res: Response) => {
  console.log("Fallback to HTTP request for hand state");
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