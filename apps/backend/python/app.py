# app.py
from flask import Flask, jsonify, Response
from flask_cors import CORS
import cv2, mediapipe as mp, math
from google.protobuf.json_format import MessageToDict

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

def is_finger_raised(lms, idx, w, h):
    if idx == 0:
        tip_x, base_x = lms[4].x*w, lms[2].x*w
        return tip_x < base_x - 0.05*w
    tip_y = lms[8+(idx-1)*4].y*h
    base_y = lms[6+(idx-1)*4].y*h
    return tip_y < base_y - 0.1*h

def is_fist_closed(lms, w, h):
    return all(not is_finger_raised(lms, i, w, h) for i in range(5))

def get_center(lms):
    try:
        x = (lms[0].x + lms[9].x)/2
        y = (lms[0].y + lms[9].y)/2
        return {"x": x, "y": y}
    except:
        return {"x": 0.5, "y": 0.5}

def distance(a,b):
    try:
        return math.hypot(a["x"]-b["x"], a["y"]-b["y"])
    except:
        return 0

def process_frame_state():
    cap = cv2.VideoCapture(0)
    ok, img = cap.read()
    cap.release()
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
        "state":"no_hand",
        "position":{"x":0.5,"y":0.5},
        "twoHands":False,
        "hands":[],
        "zoomGesture":False,
        "zoomDistance":0
    }

    if res.multi_hand_landmarks:
        centers, closed = [], 0
        for lms, handedness in zip(res.multi_hand_landmarks, res.multi_handedness):
            t = MessageToDict(handedness)["classification"][0]["label"]
            c = get_center(lms.landmark)
            fist = is_fist_closed(lms.landmark, w, h)
            state["hands"].append({"type":t,"position":c,"closed":fist})
            centers.append(c)
            if fist: closed += 1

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
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        return
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frame = cv2.flip(frame,1)
        ret, buf = cv2.imencode('.jpg', frame)
        if not ret:
            continue
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + buf.tobytes() + b'\r\n')
    cap.release()

@app.route("/video_feed")
def video_feed():
    return Response(gen_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__=="__main__":
    app.run(port=5000, debug=True)
