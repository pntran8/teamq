from flask import Flask, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import math
from google.protobuf.json_format import MessageToDict

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:3000", "http://localhost:3001"]}})

mp_hands = mp.solutions.hands
hand_detector = mp_hands.Hands(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

# sees if the finger is raised (return bool)
def is_finger_raised(landmarks, finger_idx, img_w, img_h):
    if finger_idx == 0:
        tip_id, base_id = 4, 2
        tip_x = landmarks[tip_id].x * img_w
        base_x = landmarks[base_id].x * img_w
        return tip_x < (base_x - 0.05 * img_w)
    tip_id = 8 + (finger_idx - 1) * 4
    base_id = 6 + (finger_idx - 1) * 4
    tip_y = landmarks[tip_id].y * img_h
    base_y = landmarks[base_id].y * img_h
    return tip_y < (base_y - 0.1 * img_h)

# sees if fist is closed, return bool
def is_fist_closed(landmarks, img_w, img_h):
    return all(not is_finger_raised(landmarks, i, img_w, img_h) for i in range(5))

# returns the center of your hand position
def get_hand_center_position(landmarks):
    try:
        wrist = landmarks[0]
        middle_mcp = landmarks[9]
        x = (wrist.x + middle_mcp.x) / 2
        y = (wrist.y + middle_mcp.y) / 2
        return {"x": x if 0 <= x <= 1 else 0.5, "y": y if 0 <= y <= 1 else 0.5}
    except:
        return {"x": 0.5, "y": 0.5}

# distance between two points (pass in the hand center positions)
def calculate_distance(p1, p2):
    try:
        return math.hypot(p1["x"] - p2["x"], p1["y"] - p2["y"])
    except:
        return 0

# gets the state for the video
def process_frame_for_state():
    cap = cv2.VideoCapture(0)
    success, img = cap.read()
    cap.release()
    if not success:
        return {
            "state": "no_hand",
            "position": {"x": 0.5, "y": 0.5},
            "twoHands": False,
            "hands": [],
            "zoomGesture": False,
            "zoomDistance": 0
        }
    img = cv2.flip(img, 1)
    h, w, _ = img.shape
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    results = hand_detector.process(img_rgb)

    # default
    state = {
        "state": "no_hand",
        "position": {"x": 0.5, "y": 0.5},
        "twoHands": False,
        "hands": [],
        "zoomGesture": False,
        "zoomDistance": 0
    }

    # landmarks
    if results.multi_hand_landmarks:
        hand_centers = []
        closed_hands = 0

        for handLms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
            hand_type = MessageToDict(handedness)["classification"][0]["label"]
            center = get_hand_center_position(handLms.landmark)
            closed = is_fist_closed(handLms.landmark, w, h)
            state["hands"].append({
                "type": hand_type,
                "position": center,
                "closed": closed
            })
            hand_centers.append(center)
            if closed:
                closed_hands += 1

        if len(state["hands"]) == 1:
            state["state"] = "closed" if state["hands"][0]["closed"] else "open"
            state["position"] = state["hands"][0]["position"]
        else:
            state["twoHands"] = True
            dist = calculate_distance(hand_centers[0], hand_centers[1])
            state["zoomDistance"] = dist
            if closed_hands >= 2:
                state["zoomGesture"] = True
    return state

# gets the hand state
@app.route("/api/handstate", methods=["GET"])
def hand_state():
    return jsonify(process_frame_for_state())

#the MEAT of the thingy
def generate_frames():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        return

    while True:
        success, frame = cap.read()
        if not success:
            break
        frame = cv2.flip(frame, 1)
        ret, buf = cv2.imencode(".jpg", frame)
        if not ret:
            continue
        frame_bytes = buf.tobytes()
        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
        )
    cap.release()

@app.route("/video_feed")
def video_feed():
    return Response(
        generate_frames(),
        mimetype="multipart/x-mixed-replace; boundary=frame"
    )

if __name__ == "__main__":
    app.run(port=5000, debug=True)
