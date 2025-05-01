from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
import math
import threading
from google.protobuf.json_format import MessageToDict
from flask_socketio import SocketIO, emit
import time
import base64

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:3001"]
    }
})
socketio = SocketIO(app, cors_allowed_origins=["http://localhost:3000", "http://localhost:3001"])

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
# WebSocket threads
ws_clients = set()
broadcasting = False
broadcast_thread = None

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
        "rotationSpeed": 0.0,
        "timestamp": time.time()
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

# WebSocket event handlers
@socketio.on('connect')
def handle_connect():
    """Handle new WebSocket client connection"""
    print(f"Client connected: {request.sid}")
    ws_clients.add(request.sid)
    # Start broadcasting if this is the first client
    start_broadcasting()

@socketio.on('disconnect')
def handle_disconnect():
    """Handle WebSocket client disconnection"""
    print(f"Client disconnected: {request.sid}")
    if request.sid in ws_clients:
        ws_clients.remove(request.sid)

    # Stop broadcasting if no clients left
    if not ws_clients:
        stop_broadcasting()

@socketio.on('start_tracking')
def handle_start_tracking():
    """Client requests to start tracking"""
    start_broadcasting()
    emit('tracking_status', {'status': 'started'})

@socketio.on('stop_tracking')
def handle_stop_tracking():
    """Client requests to stop tracking"""
    stop_broadcasting()
    emit('tracking_status', {'status': 'stopped'})

def broadcast_hand_state():
    """Continuously broadcast hand state to all connected clients"""
    global broadcasting

    print("Starting hand state broadcast...")
    frame_count = 0
    start_time = time.time()
    fps = 0

    while broadcasting and ws_clients:
        try:
            # Capture and process frame
            frame, error = capture_frame()
            if error:
                print(f"Frame capture error: {error}")
                time.sleep(0.1)
                continue

            # Process frame for hand tracking
            state = process_frame(frame)

            # Calculate FPS every 10 frames
            frame_count += 1
            if frame_count % 10 == 0:
                end_time = time.time()
                fps = 10 / (end_time - start_time)
                start_time = end_time
                state['fps'] = round(fps, 1)

            # Optionally encode frame for video feed
            if frame_count % 2 == 0:  # Send every other frame to reduce bandwidth
                _, buffer = cv2.imencode('.jpg', cv2.cvtColor(frame, cv2.COLOR_RGB2BGR),
                                         [cv2.IMWRITE_JPEG_QUALITY, 70])
                img_base64 = base64.b64encode(buffer).decode('utf-8')
                state['image'] = f"data:image/jpeg;base64,{img_base64}"

            # Broadcast to all clients
            socketio.emit('hand_state_update', state)

            # Control frame rate
            time.sleep(0.033)  # ~30 FPS target

        except Exception as e:
            print(f"Broadcast error: {str(e)}")
            time.sleep(0.1)

def start_broadcasting():
    """Start broadcasting thread if not already running"""
    global broadcasting, broadcast_thread

    if not broadcasting and ws_clients:
        broadcasting = True
        broadcast_thread = threading.Thread(target=broadcast_hand_state)
        broadcast_thread.daemon = True
        broadcast_thread.start()
        print("Broadcasting started")

def stop_broadcasting():
    """Stop broadcasting thread"""
    global broadcasting
    broadcasting = False
    print("Broadcasting stopped")

if __name__ == "__main__":
    socketio.run(app, port=5000, debug=True, allow_unsafe_werkzeug=True)