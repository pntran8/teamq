const express = require("express");
const router = express.Router();

// Keep your original route handler
router.post("/", async (req, res) => {
  const motion = req.body.motion || "none";
  console.log("motion is: ", motion);

  try {
    const response = await fetch("http://localhost:5000/api/handmotion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motion }),
    });

    if (!response.ok) {
      throw new Error(`Flask server responded with status: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Error calling Flask backend:", error);
    res.status(500).json({ error: "Failed to fetch motion result" });
  }
});

// Keep your original video proxy endpoint
router.get("/video", (req, res) => {
  // Forward the request to Flask's video feed
  res.redirect("http://localhost:5000/video_feed");
});

module.exports = router;
