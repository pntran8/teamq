from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
import math
import threading
from google.protobuf.json_format import MessageToDict

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:3001"]
    }
})

# MediaPipe configuration
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)

# Thread-safe camera access
camera_lock = threading.Lock()

def get_camera():
    """Initialize camera with platform-specific settings"""
    # Try different backends for Windows compatibility
    for backend in [cv2.CAP_DSHOW, cv2.CAP_ANY]:
        cap = cv2.VideoCapture(0, backend)
        if cap.isOpened():
            return cap
    return None

def capture_frame():
    """Thread-safe frame capture with error handling"""
    with camera_lock:
        cap = get_camera()
        if not cap or not cap.isOpened():
            return None, "Camera unavailable"

        # Configure camera
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

        try:
            success, frame = cap.read()
            if not success:
                return None, "Frame capture failed"

            # Process frame
            frame = cv2.flip(frame, 1)
            frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            # Square crop
            h, w = frame.shape[:2]
            size = min(h, w)
            frame = frame[(h-size)//2:(h-size)//2+size, (w-size)//2:(w-size)//2+size]
            return cv2.resize(frame, (640, 640)), None

        except Exception as e:
            return None, str(e)
        finally:
            cap.release()

# Gesture detection functions (keep your existing implementations)
# [Include all your gesture detection functions here unchanged]
# is_finger_raised, is_fist_closed, get_index_finger_position,
# get_hand_center_position, calculate_distance, detect_rotation_gesture

def process_frame(img):
    """Process frame with MediaPipe and return state"""
    state = {
        "state": "no_hand",
        "position": {"x": 0.5, "y": 0.5},
        "twoHands": False,
        "hands": [],
        "zoomGesture": False,
        "zoomDistance": 0.0,
        "rotationGesture": False,
        "rotationAngle": 0.0,
        "rotationSpeed": 0.0
    }

    try:
        results = hands.process(img)
        if not results.multi_hand_landmarks:
            return state

        hand_centers = []
        closed_hands = 0

        for handLms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
            label = MessageToDict(handedness)['classification'][0]['label']
            center = get_hand_center_position(handLms.landmark)
            rot = detect_rotation_gesture(handLms.landmark, 640, 640)
            closed = is_fist_closed(handLms.landmark, 640, 640)

            hand_info = {
                "type": label,
                "position": center,
                "closed": closed,
                "is_rotation_gesture": rot["is_rotation_gesture"],
                "rotation_angle": rot["rotation_angle"],
                "rotation_speed": rot["rotation_speed"]
            }
            state["hands"].append(hand_info)
            hand_centers.append(center)
            closed_hands += closed

            if rot["is_rotation_gesture"]:
                state["rotationGesture"] = True
                state["rotationAngle"] = rot["rotation_angle"]
                state["rotationSpeed"] = rot["rotation_speed"]

        if len(hand_centers) == 1:
            state["state"] = "closed" if state["hands"][0]["closed"] else "open"
            state["position"] = state["hands"][0]["position"]
        elif len(hand_centers) > 1:
            state["twoHands"] = True
            state["zoomDistance"] = calculate_distance(hand_centers[0], hand_centers[1])
            state["zoomGesture"] = closed_hands >= 2

    except Exception as e:
        print(f"Processing error: {str(e)}")

    return state

@app.route('/api/handstate', methods=['GET'])
def hand_state():
    frame, error = capture_frame()
    if error:
        return jsonify({"error": error}), 500
    return jsonify(process_frame(frame))

def generate_frames():
    """Video streaming generator with overlay"""
    while True:
        frame, error = capture_frame()
        if error:
            continue

        # Process frame and add overlay
        state = process_frame(frame)
        display_frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
        h, w, _ = display_frame.shape

        # Add text overlay
        y_pos = h - 50
        texts = [
            f"State: {state['state']}",
            f"Zoom: {state['zoomDistance']:.2f}" if state['twoHands'] else None,
            f"Rotation: {state['rotationAngle']:.1f}°" if state['rotationGesture'] else None
        ]

        for text in filter(None, texts):
            cv2.putText(display_frame, text, (10, y_pos),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
            y_pos -= 30

        # Encode frame
        _, buffer = cv2.imencode('.jpg', display_frame)
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')

@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    app.run(port=5000, debug=True)