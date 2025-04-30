from flask import Flask, jsonify, Response
from flask_cors import CORS
import cv2, mediapipe as mp, math
from google.protobuf.json_format import MessageToDict

# open the camera exactly once
camera = cv2.VideoCapture(0)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:3000","http://localhost:3001"]}})

# Mediapipe setup
mp_hands = mp.solutions.hands
hand_detector = mp_hands.Hands(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.75,
    min_tracking_confidence=0.75,
    max_num_hands=2
)

# … your helper functions (is_finger_raised, is_fist_closed, get_center, distance) …

def process_frame_state():
    ok, img = camera.read()
    if not ok:
        return {
            "state":"no_hand","position":{"x":0.5,"y":0.5},
            "twoHands":False,"hands":[],"zoomGesture":False,"zoomDistance":0
        }

    img = cv2.flip(img,1)
    h, w, _ = img.shape
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    res = hand_detector.process(rgb)

    state = {
        "state":"no_hand","position":{"x":0.5,"y":0.5},
        "twoHands":False,"hands":[],"zoomGesture":False,"zoomDistance":0
    }

    if res.multi_hand_landmarks:
        centers, closed = [], 0
        for lms, handedness in zip(res.multi_hand_landmarks, res.multi_handedness):
            t = MessageToDict(handedness)["classification"][0]["label"]
            c = get_center(lms.landmark)
            fist = is_fist_closed(lms.landmark, w, h)
            state["hands"].append({"type":t,"position":c,"closed":fist})
            centers.append(c)
            if fist:
                closed += 1

        if len(centers) == 1:
            state["state"]    = "closed" if state["hands"][0]["closed"] else "open"
            state["position"] = state["hands"][0]["position"]
        else:
            state["twoHands"]     = True
            d = distance(centers[0], centers[1])
            state["zoomDistance"] = d
            if closed >= 2:
                state["zoomGesture"] = True

    return state

@app.route("/api/handstate", methods=["GET"])
def handstate():
    return jsonify(process_frame_state())

def gen_frames():
    if not camera.isOpened():
        return
    while True:
        ok, frame = camera.read()
        if not ok:
            break
        frame = cv2.flip(frame,1)
        ret, buf = cv2.imencode('.jpg', frame)
        if not ret:
            continue
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + buf.tobytes() + b'\r\n')

@app.route("/video_feed")
def video_feed():
    return Response(gen_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__=="__main__":
    app.run(port=5000, debug=True)
