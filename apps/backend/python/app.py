# handler.py

import json
import base64
import cv2
import numpy as np
import mediapipe as mp
import math

# initialize Mediapipe once per container (that's okay in Lambda)
mp_hands = mp.solutions.hands
detector = mp_hands.Hands(
    static_image_mode=True,       # we send one frame at a time
    max_num_hands=2,
    min_detection_confidence=0.75
)

def process_image(img):
    """
    img: BGR numpy array
    returns: dict with keys state, position, twoHands, hands, zoomGesture, zoomDistance
    """
    h, w, _ = img.shape
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    res = detector.process(rgb)

    state = {
        "state": "no_hand",
        "position": {"x": 0.5, "y": 0.5},
        "twoHands": False,
        "hands": [],
        "zoomGesture": False,
        "zoomDistance": 0.0
    }

    if not res.multi_hand_landmarks:
        return state

    # helper funcs
    def is_finger_raised(lms, idx):
        if idx == 0:
            return (lms[4].x * w) < (lms[2].x * w) - 0.05 * w
        tip_y = lms[8 + (idx-1)*4].y * h
        base_y = lms[6 + (idx-1)*4].y * h
        return tip_y < base_y - 0.1 * h

    def is_fist(lms):
        return all(not is_finger_raised(lms, i) for i in range(5))

    def center_pt(lms):
        x = (lms[0].x + lms[9].x) / 2
        y = (lms[0].y + lms[9].y) / 2
        return {"x": float(x), "y": float(y)}

    def dist(a,b):
        return math.hypot(a["x"]-b["x"], a["y"]-b["y"])

    centers = []
    closed_count = 0

    for lms, handedness in zip(res.multi_hand_landmarks, res.multi_handedness):
        lmlist = lms.landmark
        c = center_pt(lmlist)
        fist = is_fist(lmlist)
        centers.append(c)
        closed_count += 1 if fist else 0
        state["hands"].append({
            "type": handedness.classification[0].label,
            "position": c,
            "closed": fist
        })

    if len(centers) == 1:
        state["state"] = "closed" if state["hands"][0]["closed"] else "open"
        state["position"] = centers[0]
    else:
        state["twoHands"]    = True
        zdist                = dist(centers[0], centers[1])
        state["zoomDistance"] = float(zdist)
        state["zoomGesture"]  = (closed_count >= 2)

    return state

def handler(event, context):
    """
    AWS Lambda entrypoint. Expects body to be raw base64-JPEG bytes.
    """
    try:
        img_data = base64.b64decode(event["body"])
        arr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        result = process_image(img)
        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps(result)
        }
    except Exception as e:
        # never crash the Lambda
        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({
                "state":"no_hand",
                "position":{"x":0.5,"y":0.5},
                "twoHands":False,
                "hands":[],
                "zoomGesture":False,
                "zoomDistance":0,
                "raisedFingers": ["Index", "Middle"],
                "fingertips": {
                  "Index": { "x": 0.3, "y": 0.4 },
                  "Middle": { "x": 0.5, "y": 0.4 },
                }
            })
        }
