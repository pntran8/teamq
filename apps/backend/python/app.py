from flask import Flask, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import math

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:3001"]
    }
})

# Initialize MediaPipe Hands for stateless frame processing
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=True,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

def is_finger_raised(landmarks, finger_idx, img_w, img_h):
    # (same logic as before)
    # ...
    return False

def is_fist_closed(landmarks, img_w, img_h):
    # (same logic as before)
    # ...
    return True

def get_hand_center_position(landmarks):
    # (same logic as before)
    return {"x": 0.5, "y": 0.5}

def detect_rotation_gesture(landmarks, img_w, img_h):
    # (same logic as before)
    return {"is_rotation_gesture": False, "rotation_angle": 0, "rotation_speed": 0}

def calculate_distance(pos1, pos2):
    # (same logic as before)
    return 0.0

def analyze_frame(frame):
    """
    Processes a single BGR frame and returns the hand state snapshot.
    """
    img = cv2.flip(frame, 1)
    h, w, _ = img.shape
    imgRGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    results = hands.process(imgRGB)

    state = {
        "state": "no_hand",
        "position": {"x": 0.5, "y": 0.5},
        "twoHands": False,
        "hands": [],
        "zoomGesture": False,
        "zoomDistance": 0,
        "rotationGesture": False,
        "rotationAngle": 0,
        "rotationSpeed": 0
    }

    if not results.multi_hand_landmarks:
        return state

    hand_centers = []
    closed_count = 0

    for handLms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
        landmarks = handLms.landmark
        hand_type = handedness.classification[0].label
        center = get_hand_center_position(landmarks)
        rotation = detect_rotation_gesture(landmarks, w, h)
        closed = is_fist_closed(landmarks, w, h)

        hand_info = {"type": hand_type, "position": center, "closed": closed}
        state["hands"].append(hand_info)
        hand_centers.append(center)
        if closed: closed_count += 1

        if rotation["is_rotation_gesture"]:
            state["rotationGesture"] = True
            state["rotationAngle"] = rotation["rotation_angle"]
            state["rotationSpeed"] = rotation["rotation_speed"]

    num = len(state["hands"])
    if num == 1:
        state["state"] = "closed" if state["hands"][0]["closed"] else "open"
        state["position"] = state["hands"][0]["position"]
    elif num >= 2:
        state["twoHands"] = True
        dist = calculate_distance(hand_centers[0], hand_centers[1])
        state["zoomDistance"] = dist
        state["zoomGesture"] = (closed_count == 2)

    return state

@app.route('/api/handstate', methods=['GET'])
def hand_state():
    cap = cv2.VideoCapture(0)
    success, frame = cap.read()
    cap.release()
    if not success:
        return jsonify({"error": "Could not open webcam"}), 500
    snapshot = analyze_frame(frame)
    return jsonify(snapshot)

def generate_frames():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        return
    while True:
        success, img = cap.read()
        if not success:
            break
        img = cv2.flip(img, 1)
        h, w, _ = img.shape
        imgRGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = hands.process(imgRGB)
        # (draw landmarks or overlays here if desired)
        ret, buffer = cv2.imencode('.jpg', img)
        frame = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
    cap.release()

@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    app.run(port=5000, debug=True)