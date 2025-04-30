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

# vars to track hand STATE
current_hand_state = {
    "state": "no_hand",  # "no_hand", "open", "closed"
    "position": {"x": 0.5, "y": 0.5},
    "twoHands": False,
    "hands": [],
    "zoomGesture": False,
    "zoomDistance": 0
}

# API endpoints
@app.route('/api/handmotion', methods=['GET'])
def hand_state():
    # gets the current hand state
    return jsonify(current_hand_state)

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

def generate_frames():
    global current_hand_state
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return jsonify({"error": "Could not open webcam"})

    # gestures
    last_hand_distance = 0
    is_zooming = False
    rotation_gesture_active = False

    while True:
        success, img = cap.read()
        if not success:
            break

        # mirrors the img for a selfie view
        img = cv2.flip(img, 1)
        h, w, _ = img.shape

        # converts to rgb for mediapipe stuff
        imgRGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = hands.process(imgRGB)

        hand_status = "No hands detected"

        # resets the hand state for this frame
        current_hand_state["state"] = "no_hand"
        current_hand_state["twoHands"] = False
        current_hand_state["hands"] = []
        current_hand_state["zoomGesture"] = False
        current_hand_state["rotationGesture"] = False
        current_hand_state["rotationAngle"] = 0
        current_hand_state["rotationSpeed"] = 0

        if results.multi_hand_landmarks:
            num_hands = len(results.multi_hand_landmarks)
            hand_centers = []
            closed_hands = 0

            # processes each detected hand
            for idx, (handLms, handedness) in enumerate(zip(results.multi_hand_landmarks, results.multi_handedness)):
                '''
                mp_drawing.draw_landmarks(
                    img,
                    handLms,
                    mp_hands.HAND_CONNECTIONS,
                    mp_drawing_styles.get_default_hand_landmarks_style(),
                    mp_drawing_styles.get_default_hand_connections_style()
                )
                '''

                hand_type = MessageToDict(handedness)['classification'][0]['label']

                # gets hand center position
                hand_center = get_hand_center_position(handLms.landmark)
                rotation_data = detect_rotation_gesture(handLms.landmark, w, h)

                # stires information about this hand
                hand_info = {
                    "type": hand_type,
                    "position": hand_center,
                    "closed": is_fist_closed(handLms.landmark, w, h),
                    "is_rotation_gesture": rotation_data["is_rotation_gesture"],
                    "rotation_angle": rotation_data["rotation_angle"],
                    "rotation_speed": rotation_data["rotation_speed"]
                }

                current_hand_state["hands"].append(hand_info)
                hand_centers.append(hand_center)

                if hand_info["closed"]:
                    closed_hands += 1

                if rotation_data["is_rotation_gesture"]:
                    current_hand_state["rotationGesture"] = True
                    current_hand_state["rotationAngle"] = rotation_data["rotation_angle"]
                    current_hand_state["rotationSpeed"] = rotation_data["rotation_speed"]

                    # Visualize rotation on the video feed (optional)
                    if rotation_data["is_rotation_gesture"]:
                        rotation_text = f"Rotation: {rotation_data['rotation_angle']:.1f}°"
                        speed_text = f"Speed: {rotation_data['rotation_speed']:.1f}"
                        cv2.putText(img, rotation_text, (10, h - 110),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
                        cv2.putText(img, speed_text, (10, h - 140),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

                # detects if the hand is a closed fist
                if is_fist_closed(handLms.landmark, w, h):
                    label = f"{hand_type} Closed Fist"
                else:
                    # if NOT closed, check which fingers are raised
                    raised_fingers = []
                    finger_names = ["Thumb", "Index", "Middle", "Ring", "Pinky"]

                    for idx, name in enumerate(finger_names):
                        if is_finger_raised(handLms.landmark, idx, w, h):
                            raised_fingers.append(name)

                    if raised_fingers:
                        label = f"{hand_type}: {', '.join(raised_fingers)} Raised"
                    else:
                        # just catching other errors
                        label = f"{hand_type} Hand (Uncategorized)"

                # displays the status on the img
                '''
                text_y_pos = 30 + (idx * 30)  # Stagger text for multiple hands
                cv2.putText(img, label, (10, text_y_pos),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

                '''
                # draws fingertip coordinates
                fingertip_ids = [4, 8, 12, 16, 20]
                fingertip_type = ["Thumb", "Index", "Middle", "Ring", "Pinky"]
                for tip_id, tip_name in zip(fingertip_ids, fingertip_type):
                    lm = handLms.landmark[tip_id]
                    cx, cy = int(lm.x * w), int(lm.y * h)

                    # colors the fingertip differently based on raised status
                    finger_idx = fingertip_ids.index(tip_id)
                    if is_finger_raised(handLms.landmark, finger_idx, w, h):
                        # TODO change colors to match style?
                        color = (0, 255, 0)  # GREEN for raised
                    else:
                        color = (0, 0, 255)  # RED for not raised

                    cv2.circle(img, (cx, cy), 10, color, cv2.FILLED)

            # updates hand status info
            if num_hands == 1:
                # single hand: use for dragging
                current_hand_state["twoHands"] = False
                first_hand = current_hand_state["hands"][0]

                current_hand_state["state"] = "closed" if first_hand["closed"] else "open"
                current_hand_state["position"] = first_hand["position"]

                hand_status = f"{first_hand['type']} Hand"

            elif num_hands >= 2:
                # two hands: check for zoom gesture
                current_hand_state["twoHands"] = True

                # calculates distance between hands... possibly more.....????
                hand_distance = calculate_distance(hand_centers[0], hand_centers[1])
                current_hand_state["zoomDistance"] = hand_distance

                # checks if both hands are closed (zoom gesture)
                if closed_hands >= 2:
                    current_hand_state["zoomGesture"] = True
                    if last_hand_distance > 0:
                        # stores zoom direction:
                        # zoom in   = +1
                        # zoom out  = -1
                        # no change = 0
                        zoom_direction = 0
                        delta = hand_distance - last_hand_distance

                        if abs(delta) > 0.01:  # threshold to avoid errors (like if your hand is shaking)
                            zoom_direction = 1 if delta > 0 else -1

                        current_hand_state["zoomDirection"] = zoom_direction

                        # displays zoom information on screen
                        zoom_text = "Zoom In" if zoom_direction > 0 else "Zoom Out" if zoom_direction < 0 else "No Zoom"
                        cv2.putText(img, f"Zoom Gesture: {zoom_text}", (10, h - 80),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

                hand_status = "Both Hands"

            # updates the last distance for next frame comparison
            if current_hand_state["zoomGesture"]:
                last_hand_distance = hand_distance
            else:
                last_hand_distance = 0

        # displays current state information
        cv2.putText(img, f"State: {current_hand_state['state']}", (10, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        # writes hand status on the bottom of the screen
        # cv2.putText(img, hand_status, (10, img.shape[0] - 20),
        #             cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)

        # encodes the image and yield as a frame for streaming
        ret, buffer = cv2.imencode('.jpg', img)
        frame = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/video_feed')
def video_feed():
    # returns a streaming response
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    app.run(port=5000, debug=True)