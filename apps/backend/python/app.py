from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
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
    "state": "no_hand",  # "no_hand", "open", or "closed"
    "position": {"x": 0, "y": 0}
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
    index_tip = landmarks[8]  # Index finger tip
    return {
        "x": index_tip.x,
        "y": index_tip.y
    }

def generate_frames():
    global current_hand_state
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return jsonify({"error": "Could not open webcam"})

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

        # Default to no hand if none detected
        current_hand_state["state"] = "no_hand"

        if results.multi_hand_landmarks:
            # We'll focus on the first detected hand for map control
            handLms = results.multi_hand_landmarks[0]
            handedness = results.multi_handedness[0]

            mp_drawing.draw_landmarks(
                img,
                handLms,
                mp_hands.HAND_CONNECTIONS,
                mp_drawing_styles.get_default_hand_landmarks_style(),
                mp_drawing_styles.get_default_hand_connections_style()
            )

            hand_type = MessageToDict(handedness)['classification'][0]['label']

            # Get the index finger position for cursor tracking
            finger_pos = get_index_finger_position(handLms.landmark, w, h)
            current_hand_state["position"] = finger_pos

            # Detect if the hand is a closed fist
            if is_fist_closed(handLms.landmark, w, h):
                label = f"{hand_type} Closed Fist"
                current_hand_state["state"] = "closed"
            else:
                # If not a closed fist, check which fingers are raised
                raised_fingers = []
                finger_names = ["Thumb", "Index", "Middle", "Ring", "Pinky"]

                for idx, name in enumerate(finger_names):
                    if is_finger_raised(handLms.landmark, idx, w, h):
                        raised_fingers.append(name)

                if raised_fingers:
                    label = f"{hand_type}: {', '.join(raised_fingers)} Raised"
                    current_hand_state["state"] = "open"
                else:
                    # This should rarely happen as it would be caught by is_fist_closed
                    label = f"{hand_type} Hand (Uncategorized)"
                    current_hand_state["state"] = "closed"

            # Display the status in the top-left corner
            cv2.putText(img, label, (10, 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)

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

            # Update hand status for both hands if detected
            if hand_status == "No hands detected":
                hand_status = hand_type + " Hand"
            else:
                hand_status = "Both Hands"

        # Display current state for debugging
        cv2.putText(img, f"State: {current_hand_state['state']}", (10, h - 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        # Write status on the bottom of the screen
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