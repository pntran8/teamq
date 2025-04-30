# app.py
import cv2
import math
from flask import Flask, jsonify, Response
from flask_cors import CORS
import mediapipe as mp
from google.protobuf.json_format import MessageToDict

# ——— open camera exactly once at import time ———
camera = cv2.VideoCapture(0)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:3000", "http://localhost:3001"]}})

# ——— Mediapipe hand detector setup ———
mp_hands = mp.solutions.hands
hand_detector = mp_hands.Hands(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)

def is_finger_raised(landmarks, idx, w, h):
    if idx == 0:
        tip_x, base_x = landmarks[4].x * w, landmarks[2].x * w
        return tip_x < base_x - 0.05 * w
    tip_y = landmarks[8 + (idx - 1) * 4].y * h
    base_y = landmarks[6 + (idx - 1) * 4].y * h
    return tip_y < base_y - 0.1 * h

def is_fist_closed(landmarks, w, h):
    return all(not is_finger_raised(landmarks, i, w, h) for i in range(5))

def get_center(landmarks):
    try:
        x = (landmarks[0].x + landmarks[9].x) / 2
        y = (landmarks[0].y + landmarks[9].y) / 2
        return {"x": x, "y": y}
    except Exception:
        return {"x": 0.5, "y": 0.5}

def calc_distance(a, b):
    try:
        return math.hypot(a["x"] - b["x"], a["y"] - b["y"])
    except Exception:
        return 0

def process_frame_state():
    """
    Captures one frame from the global `camera`, runs Mediapipe,
    and returns a dictionary with your hand state. If anything
    goes wrong, logs the error and returns a safe default.
    """
    default_state = {
        "state": "no_hand",
        "position": {"x": 0.5, "y": 0.5},
        "twoHands": False,
        "hands": [],
        "zoomGesture": False,
        "zoomDistance": 0
    }

    # 1) read from camera
    ok, img = camera.read()
    if not ok or img is None:
        app.logger.warning("Camera read failed – returning default state")
        return default_state

    try:
        # 2) preprocess & run Mediapipe
        img = cv2.flip(img, 1)
        h, w, _ = img.shape
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = hand_detector.process(rgb)

        # 3) build state dict
        state = default_state.copy()
        if results.multi_hand_landmarks:
            centers = []
            closed_count = 0

            for lms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
                hand_label = MessageToDict(handedness)["classification"][0]["label"]
                center = get_center(lms.landmark)
                closed = is_fist_closed(lms.landmark, w, h)

                state["hands"].append({
                    "type": hand_label,
                    "position": center,
                    "closed": closed
                })
                centers.append(center)
                if closed:
                    closed_count += 1

            # single vs two-hand logic
            if len(centers) == 1:
                state["state"] = "closed" if state["hands"][0]["closed"] else "open"
                state["position"] = state["hands"][0]["position"]
            else:
                state["twoHands"] = True
                d = calc_distance(centers[0], centers[1])
                state["zoomDistance"] = d
                if closed_count >= 2:
                    state["zoomGesture"] = True

        return state

    except Exception as e:
        app.logger.error("Error in process_frame_state", exc_info=True)
        return default_state

@app.route("/api/handstate", methods=["GET"])
def handstate():
    # this will never 500, always returns a valid JSON state
    return jsonify(process_frame_state())

def gen_frames():
    """
    Streams JPEGs from the same `camera` instance.
    """
    if not camera.isOpened():
        return

    while True:
        ok, frame = camera.read()
        if not ok:
            break
        frame = cv2.flip(frame, 1)
        ret, buf = cv2.imencode(".jpg", frame)
        if not ret:
            continue
        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n" + buf.tobytes() + b"\r\n"
        )

@app.route("/video_feed")
def video_feed():
    return Response(
        gen_frames(),
        mimetype="multipart/x-mixed-replace; boundary=frame"
    )

if __name__ == "__main__":
    app.run(port=5000, debug=True)
