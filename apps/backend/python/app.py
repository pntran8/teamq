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

# For API endpoint
@app.route('/api/handmotion', methods=['POST'])
def hand_motion_api():
    # here it process a single frame sent from the frontend
    return jsonify({"result": "Hand motion API endpoint ready"})

# for video streaming :DDDDDDDD
def generate_frames():
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return jsonify({"error": "Could not open webcam"})

    while True:
        success, img = cap.read()
        if not success:
            break

        # mirror the image so it looks normal
        img = cv2.flip(img, 1)

        # converts to rgb for MediaPipe
        imgRGB = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # processes the image
        results = hands.process(imgRGB)

        # draw landmarks on the image
        hand_status = "No hands detected"

        if results.multi_hand_landmarks:
            for handLms, handedness in zip(results.multi_hand_landmarks, results.multi_handedness):
                # print hand landmarks and finger tip coords
                # draws landmarks
                # mpDraw.draw_landmarks(img, handLms, mpHands.HAND_CONNECTIONS)
                # draws landmarks
                mp_drawing.draw_landmarks(
                    img,
                    handLms,
                    mp_hands.HAND_CONNECTIONS,
                    mp_drawing_styles.get_default_hand_landmarks_style(),
                    mp_drawing_styles.get_default_hand_connections_style())

                # Get hand type
                hand_type = MessageToDict(handedness)['classification'][0]['label']

                # Mark hand type on image
                # if hand_type == 'Left':
                #     cv2.putText(img, f'{hand_type} Hand', (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                # else:
                #     cv2.putText(img, f'{hand_type} Hand', (img.shape[1] - 200, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

                # fingertip coordinates????? (landmarks: 4 thumb, 8 index, 12 middle, 16 ring, 20 pinky)
                h, w, _ = img.shape
                fingertip_ids = [4, 8, 12, 16, 20]
                fingertip_type = ["Thumb", "Index", "Middle", "Ring", "Pinky"]

                for tip_id, tip_name in zip(fingertip_ids, fingertip_type):
                    lm = handLms.landmark[tip_id]
                    cx, cy = int(lm.x * w), int(lm.y * h)
                    cv2.circle(img, (cx, cy), 10, (255, 0, 0), cv2.FILLED)
                    cv2.putText(img, f"{tip_name}, ({cx}, {cy})", (cx + 10, cy - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 1)

                # Update status
                if hand_status == "No hands detected":
                    hand_status = hand_type + " Hand"
                else:
                    hand_status = "Both Hands"

        # Write status on the image
        cv2.putText(img, hand_status, (10, img.shape[0] - 20), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)

        # Convert the image to bytes
        ret, buffer = cv2.imencode('.jpg', img)
        frame = buffer.tobytes()

        # Yield the frame for streaming
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/video_feed')
def video_feed():
    # Return a streaming response
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    app.run(port=5000, debug=True)