from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
import math
from google.protobuf.json_format import MessageToDict

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:3001"]
    }
})

# vars for hand tracking (the hand itself)
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

# API endpoints
'''
@app.route('/api/handstate', methods=['GET'])
def hand_state():
    # gets the current hand state
    return jsonify(current_hand_state)
    '''

def is_finger_raised(landmarks, finger_idx, img_w, img_h):
    """
    determines if a finger is raised based on its landmarks

    args:
        landmarks: hand landmarks from mediapipe
        finger_idx: index of the fingers (0 thumb, 1 index, 2 middle, 3 ring, 4 pinky)
        img_w, img_h: img dimensions

    returns:
        bool indicating if the finger is raised or not
    """
    # each finger has base (MCP), middle (PIP), and tip (TIP) joints
    # for the thumb, use CMC, MCP, and TIP

    # gets the corresponding landmark point thingy for each finger
    if finger_idx == 0:  # Thumb
        tip_id = 4
        mid_id = 3
        base_id = 2
    else:
        # for other fingers that aren't the thumb
        tip_id = 8 + (finger_idx - 1) * 4
        mid_id = 7 + (finger_idx - 1) * 4
        base_id = 6 + (finger_idx - 1) * 4

    # gets the coords of the landmarks
    tip_y = landmarks[tip_id].y * img_h
    mid_y = landmarks[mid_id].y * img_h
    base_y = landmarks[base_id].y * img_h

    # for the thumb (moves differently)
    if finger_idx == 0:
        # check if it's extended outward (x position)
        tip_x = landmarks[tip_id].x * img_w
        base_x = landmarks[base_id].x * img_w
        return tip_x < (base_x - 0.05 * img_w)
    else:
        # other fingers, they're raised if the tip is higher than the base
        # with some margin to account for perspective/err
        return tip_y < (base_y - 0.1 * img_h)

def is_fist_closed(landmarks, img_w, img_h):
    """
    determines if the hand is in a closed fist position

    args:
        landmarks: The hand landmarks from mediapie
        img_w, img_h: img dimensions

    returns:
        bool indicating if hand is closed fist
    """
    # fist is closed when all fingers are not raised
    for finger_idx in range(5):
        if is_finger_raised(landmarks, finger_idx, img_w, img_h):
            return False
    return True

def get_index_finger_position(landmarks, img_w, img_h):
    """
    gets the position of the index finger tip

    args:
        landmarks: The hand landmarks from mediapie
        img_w, img_h: img dimensions

    returns:
        (x, y) coords NORMALIZED from 0-1
    """
    try:
        index_tip = landmarks[8]  # Index finger tip

        # are coordinates valid nums?
        x = index_tip.x if isinstance(index_tip.x, float) and -1 <= index_tip.x <= 1 else 0.5
        y = index_tip.y if isinstance(index_tip.y, float) and -1 <= index_tip.y <= 1 else 0.5

        return {
            "x": x,
            "y": y
        }

    except (IndexError, AttributeError):
        return {"x": 0.5, "y": 0.5}

def get_hand_center_position(landmarks):
    """
    calacultaes the center position of hand

    args:
        landmarks: The hand landmarks from mediapie

    returns:
        (x, y) coords NORMALIZED from 0-1
    """
    try:
        # palm landmarks --> calculating center of palm
        wrist = landmarks[0]  # wrist
        middle_mcp = landmarks[9]  # middle finger MCP (base)

        # calculates avg pos
        x = (wrist.x + middle_mcp.x) / 2
        y = (wrist.y + middle_mcp.y) / 2

        # are coordinates valid nums?
        x = x if isinstance(x, float) and -1 <= x <= 1 else 0.5
        y = y if isinstance(y, float) and -1 <= y <= 1 else 0.5

        return {
            "x": x,
            "y": y
        }

    except (IndexError, AttributeError):
        return {"x": 0.5, "y": 0.5}

def calculate_distance(pos1, pos2):
    """
    calculates dist btwen 2 pts

    ars:
        pos1, pos2: 2 position dictionaries with x,y coordinates

    returns:
        dist as a float
    """
    try:
        # distance formulaaaaaaa
        return math.sqrt((pos1['x'] - pos2['x'])**2 + (pos1['y'] - pos2['y'])**2)
    except (KeyError, TypeError):
        return 0


def detect_rotation_gesture(landmarks, img_w, img_h):
    """
    Detects when only index and middle fingers are raised and calculates rotation angles.

    Args:
        landmarks: Hand landmarks from mediapipe
        img_w, img_h: Image dimensions

    Returns:
        Dictionary containing:
        - is_rotation_gesture: Boolean indicating if only index and middle fingers are raised
        - rotation_angle: Angle in degrees (clockwise +, counterclockwise -)
        - rotation_speed: Estimated rotation speed based on finger position
    """
    # Check if only index and middle fingers are raised
    fingers_raised = [
        is_finger_raised(landmarks, 0, img_w, img_h),  # Thumb
        is_finger_raised(landmarks, 1, img_w, img_h),  # Index
        is_finger_raised(landmarks, 2, img_w, img_h),  # Middle
        is_finger_raised(landmarks, 3, img_w, img_h),  # Ring
        is_finger_raised(landmarks, 4, img_w, img_h)   # Pinky
    ]

    # Check if only index and middle fingers are raised (True for index and middle, False for others)
    is_rotation_gesture = (fingers_raised == [False, True, True, False, False])

    if not is_rotation_gesture:
        return {
            "is_rotation_gesture": False,
            "rotation_angle": 0,
            "rotation_speed": 0
        }

    # Get landmark positions for calculations
    wrist = landmarks[0]          # Wrist landmark
    index_tip = landmarks[8]      # Index fingertip
    middle_tip = landmarks[12]    # Middle fingertip
    palm_center = landmarks[9]    # Middle finger MCP (base)

    # Calculate vectors
    # Vector from palm center to middle of fingertips
    fingertips_center_x = (index_tip.x + middle_tip.x) / 2
    fingertips_center_y = (index_tip.y + middle_tip.y) / 2

    # Calculate angle from palm center to fingertips center
    dx = fingertips_center_x - palm_center.x
    dy = fingertips_center_y - palm_center.y

    # Calculate angle in radians and convert to degrees
    import math
    angle_rad = math.atan2(dy, dx)
    angle_deg = math.degrees(angle_rad)

    # Normalize angle to 0-360 range
    if angle_deg < 0:
        angle_deg += 360

    # Calculate a reference angle (vertical is 0°)
    reference_angle = 90  # Consider right direction (horizontal) as 0°
    adjusted_angle = (angle_deg - reference_angle) % 360

    # Calculate distance between fingertips as a measure of rotation intensity/speed
    distance = math.sqrt((index_tip.x - middle_tip.x)**2 + (index_tip.y - middle_tip.y)**2)

    # Map rotation angle to clockwise/counterclockwise
    # Normalize to -180 to +180 range
    if adjusted_angle > 180:
        adjusted_angle -= 360

    # Scale rotation speed based on finger spread and angle
    rotation_speed = distance * 100  # Adjust multiplier as needed for sensitivity

    # If angle is in left hemisphere, make rotation counterclockwise (negative)
    if -180 <= adjusted_angle < 0:
        rotation_speed = -rotation_speed

    return {
        "is_rotation_gesture": True,
        "rotation_angle": adjusted_angle,
        "rotation_speed": rotation_speed
    }

def process_frame(img):
    """
    Run mediapipe on a single frame and return exactly the same
    state dict you used to build in current_hand_state.
    """
    h, w, _ = img.shape
    results = hands.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))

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

    if not results.multi_hand_landmarks:
        return state

    hand_centers = []
    closed_hands = 0

    # Build per-hand info
    for handLms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
        label = MessageToDict(handedness)['classification'][0]['label']
        center = get_hand_center_position(handLms.landmark)
        rot = detect_rotation_gesture(handLms.landmark, w, h)
        closed = is_fist_closed(handLms.landmark, w, h)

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

    # Single- vs. two-hand logic
    if len(hand_centers) == 1:
        state["state"] = "closed" if state["hands"][0]["closed"] else "open"
        state["position"] = state["hands"][0]["position"]
    else:
        state["twoHands"] = True
        d = calculate_distance(hand_centers[0], hand_centers[1])
        state["zoomDistance"] = d
        if closed_hands >= 2:
            state["zoomGesture"] = True

    return state

@app.route('/api/handstate', methods=['GET'])
def hand_state():
    cap = cv2.VideoCapture(0)
    success, frame = cap.read()
    cap.release()
    if not success:
        return jsonify({"error": "Could not open webcam"}), 500

    # flip for selfie view
    frame = cv2.flip(frame, 1)
    state = process_frame(frame)
    return jsonify(state)

def generate_frames():
    """
    Captures from webcam, runs process_frame() on each frame to get hand
    state, overlays status text on the image, and yields a multipart MJPEG stream.
    """
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise RuntimeError("Could not open webcam")

    last_hand_distance = 0.0

    while True:
        success, img = cap.read()
        if not success:
            break

        # mirror for selfie view
        img = cv2.flip(img, 1)
        h, w, _ = img.shape

        # get fresh hand-tracking state
        state = process_frame(img)

        # --- Overlay text feedback ---
        # 1) Basic open/closed state
        cv2.putText(
            img,
            f"State: {state['state']}",
            (10, h - 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        # 2) Zoom info if two-hands detected
        if state.get("twoHands", False):
            zd = state.get("zoomDistance", 0.0)
            ztxt = "Zooming" if state.get("zoomGesture", False) else "No Zoom"
            cv2.putText(
                img,
                f"{ztxt}: {zd:.2f}",
                (10, h - 80),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )

        # 3) Rotation info if rotation gesture active
        if state.get("rotationGesture", False):
            ra = state.get("rotationAngle", 0.0)
            rs = state.get("rotationSpeed", 0.0)
            cv2.putText(
                img,
                f"Rot: {ra:.1f}°",
                (10, h - 110),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )
            cv2.putText(
                img,
                f"Speed: {rs:.1f}",
                (10, h - 140),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )

        # --- Encode & yield frame ---
        ret, buffer = cv2.imencode('.jpg', img)
        if not ret:
            continue
        frame_bytes = buffer.tobytes()
        yield (
            b'--frame\r\n'
            b'Content-Type: image/jpeg\r\n\r\n' +
            frame_bytes +
            b'\r\n'
        )

    cap.release()

@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    app.run(port=5000, debug=True)