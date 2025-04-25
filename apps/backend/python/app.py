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

# Global variables for hand tracking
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

# Global variable to track hand state
current_hand_state = {
    "state": "no_hand",  # "no_hand", "open", "closed"
    "position": {"x": 0.5, "y": 0.5},
    "twoHands": False,
    "hands": [],
    "zoomGesture": False,
    "zoomDistance": 0
}

# For API endpoint
@app.route('/api/handmotion', methods=['POST'])
def hand_motion_api():
    # Return the current hand state
    return jsonify(current_hand_state)

@app.route('/api/handstate', methods=['GET'])
def hand_state():
    # Simple endpoint to get the current hand state
    return jsonify(current_hand_state)

def is_finger_raised(landmarks, finger_idx, img_w, img_h):
    """
    Determine if a finger is raised based on its landmarks.

    Args:
        landmarks: The hand landmarks from MediaPipe
        finger_idx: The index of the finger (0=thumb, 1=index, 2=middle, 3=ring, 4=pinky)
        img_w, img_h: Image dimensions

    Returns:
        Boolean indicating if the finger is raised
    """
    # Each finger has base (MCP), middle (PIP), and tip (TIP) joints
    # For the thumb, we'll use CMC, MCP, and TIP

    # Get the corresponding landmark indices for each finger
    if finger_idx == 0:  # Thumb
        tip_id = 4
        mid_id = 3
        base_id = 2
    else:
        # For other fingers: Index, Middle, Ring, Pinky
        tip_id = 8 + (finger_idx - 1) * 4
        mid_id = 7 + (finger_idx - 1) * 4
        base_id = 6 + (finger_idx - 1) * 4

    # Get the coordinates of the landmarks
    tip_y = landmarks[tip_id].y * img_h
    mid_y = landmarks[mid_id].y * img_h
    base_y = landmarks[base_id].y * img_h

    # For the thumb (which moves differently)
    if finger_idx == 0:
        # For thumb, check if it's extended outward (x position)
        tip_x = landmarks[tip_id].x * img_w
        base_x = landmarks[base_id].x * img_w
        return tip_x < (base_x - 0.05 * img_w)
    else:
        # For other fingers, they're raised if the tip is higher than the base
        # with some margin to account for perspective
        return tip_y < (base_y - 0.1 * img_h)

def is_fist_closed(landmarks, img_w, img_h):
    """
    Determine if the hand is in a closed fist position.

    Args:
        landmarks: The hand landmarks from MediaPipe
        img_w, img_h: Image dimensions

    Returns:
        Boolean indicating if the hand is a closed fist
    """
    # A fist is closed when all fingers are not raised
    for finger_idx in range(5):  # 0=thumb, 1=index, 2=middle, 3=ring, 4=pinky
        if is_finger_raised(landmarks, finger_idx, img_w, img_h):
            return False
    return True

def get_index_finger_position(landmarks, img_w, img_h):
    """
    Get the position of the index finger tip.

    Args:
        landmarks: The hand landmarks from MediaPipe
        img_w, img_h: Image dimensions

    Returns:
        (x, y) coordinates normalized from 0-1
    """
    try:
        index_tip = landmarks[8]  # Index finger tip

        # Ensure coordinates are valid numbers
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
    Calculate the center position of a hand.

    Args:
        landmarks: The hand landmarks from MediaPipe

    Returns:
        (x, y) coordinates normalized from 0-1
    """
    try:
        # Use palm landmarks to calculate center
        wrist = landmarks[0]  # Wrist
        middle_mcp = landmarks[9]  # Middle finger MCP (base)

        # Calculate average position
        x = (wrist.x + middle_mcp.x) / 2
        y = (wrist.y + middle_mcp.y) / 2

        # Ensure coordinates are valid numbers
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
    Calculate the distance between two points.

    Args:
        pos1, pos2: Two position dictionaries with x,y coordinates

    Returns:
        Distance as a float
    """
    try:
        return math.sqrt((pos1['x'] - pos2['x'])**2 + (pos1['y'] - pos2['y'])**2)
    except (KeyError, TypeError):
        return 0

def generate_frames():
    global current_hand_state
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return jsonify({"error": "Could not open webcam"})

    # For tracking zoom gesture
    last_hand_distance = 0
    is_zooming = False

    while True:
        success, img = cap.read()
        if not success:
            break

        # Mirror the image for a selfie view
        img = cv2.flip(img, 1)
        h, w, _ = img.shape

        # Convert to RGB for MediaPipe processing
        imgRGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = hands.process(imgRGB)

        hand_status = "No hands detected"

        # Reset the hand state for this frame
        current_hand_state["state"] = "no_hand"
        current_hand_state["twoHands"] = False
        current_hand_state["hands"] = []
        current_hand_state["zoomGesture"] = False

        if results.multi_hand_landmarks:
            num_hands = len(results.multi_hand_landmarks)
            hand_centers = []
            closed_hands = 0

            # Process each detected hand
            for idx, (handLms, handedness) in enumerate(zip(results.multi_hand_landmarks, results.multi_handedness)):
                mp_drawing.draw_landmarks(
                    img,
                    handLms,
                    mp_hands.HAND_CONNECTIONS,
                    mp_drawing_styles.get_default_hand_landmarks_style(),
                    mp_drawing_styles.get_default_hand_connections_style()
                )

                hand_type = MessageToDict(handedness)['classification'][0]['label']

                # Get hand center position
                hand_center = get_hand_center_position(handLms.landmark)

                # Store information about this hand
                hand_info = {
                    "type": hand_type,
                    "position": hand_center,
                    "closed": is_fist_closed(handLms.landmark, w, h)
                }

                current_hand_state["hands"].append(hand_info)
                hand_centers.append(hand_center)

                if hand_info["closed"]:
                    closed_hands += 1

                # Detect if the hand is a closed fist
                if is_fist_closed(handLms.landmark, w, h):
                    label = f"{hand_type} Closed Fist"
                else:
                    # If not a closed fist, check which fingers are raised
                    raised_fingers = []
                    finger_names = ["Thumb", "Index", "Middle", "Ring", "Pinky"]

                    for idx, name in enumerate(finger_names):
                        if is_finger_raised(handLms.landmark, idx, w, h):
                            raised_fingers.append(name)

                    if raised_fingers:
                        label = f"{hand_type}: {', '.join(raised_fingers)} Raised"
                    else:
                        # This should rarely happen as it would be caught by is_fist_closed
                        label = f"{hand_type} Hand (Uncategorized)"

                # Display the status on the image
                text_y_pos = 30 + (idx * 30)  # Stagger text for multiple hands
                cv2.putText(img, label, (10, text_y_pos),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

                # Draw fingertip coordinates
                fingertip_ids = [4, 8, 12, 16, 20]
                fingertip_type = ["Thumb", "Index", "Middle", "Ring", "Pinky"]
                for tip_id, tip_name in zip(fingertip_ids, fingertip_type):
                    lm = handLms.landmark[tip_id]
                    cx, cy = int(lm.x * w), int(lm.y * h)

                    # Color the fingertip differently based on raised status
                    finger_idx = fingertip_ids.index(tip_id)
                    if is_finger_raised(handLms.landmark, finger_idx, w, h):
                        color = (0, 255, 0)  # Green for raised
                    else:
                        color = (0, 0, 255)  # Red for not raised

                    cv2.circle(img, (cx, cy), 10, color, cv2.FILLED)

            # Update hand status information
            if num_hands == 1:
                # Single hand - use for dragging
                current_hand_state["twoHands"] = False
                first_hand = current_hand_state["hands"][0]

                # For single hand, use it for dragging
                current_hand_state["state"] = "closed" if first_hand["closed"] else "open"
                current_hand_state["position"] = first_hand["position"]

                hand_status = f"{first_hand['type']} Hand"

            elif num_hands >= 2:
                # Two hands - check for zoom gesture
                current_hand_state["twoHands"] = True

                # Calculate distance between first two hands
                hand_distance = calculate_distance(hand_centers[0], hand_centers[1])
                current_hand_state["zoomDistance"] = hand_distance

                # Check if both hands are closed (zoom gesture)
                if closed_hands >= 2:
                    current_hand_state["zoomGesture"] = True
                    if last_hand_distance > 0:
                        # Store zoom direction: +1 for zoom in, -1 for zoom out, 0 for no change
                        zoom_direction = 0
                        delta = hand_distance - last_hand_distance

                        if abs(delta) > 0.01:  # Threshold to avoid minor fluctuations
                            zoom_direction = 1 if delta > 0 else -1

                        current_hand_state["zoomDirection"] = zoom_direction

                        # Display zoom information on screen
                        zoom_text = "Zoom In" if zoom_direction > 0 else "Zoom Out" if zoom_direction < 0 else "No Zoom"
                        cv2.putText(img, f"Zoom Gesture: {zoom_text}", (10, h - 80),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

                hand_status = "Both Hands"

            # Update the last distance for next frame comparison
            if current_hand_state["zoomGesture"]:
                last_hand_distance = hand_distance
            else:
                last_hand_distance = 0

        # Display current state information
        cv2.putText(img, f"State: {current_hand_state['state']}", (10, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        # Write hand status on the bottom of the screen
        cv2.putText(img, hand_status, (10, img.shape[0] - 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)

        # Encode the image and yield as a frame for streaming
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