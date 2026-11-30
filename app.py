import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from modules.db import init_db, save_event, get_events
from modules.vision import describe_image
from modules.iot import device_status, update_device
from modules.emergency import create_sos_event
from modules.communication import get_phrase

load_dotenv()
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024
init_db()

@app.get("/")
def home():
    return render_template("index.html", app_name=os.getenv("APP_NAME", "ACCESS AI"))

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "app": "ACCESS AI", "mode": "demo-ready"})

@app.post("/api/vision")
def vision():
    if "image" not in request.files:
        return jsonify({"error": "Please choose an image first."}), 400
    image = request.files["image"]
    if not image.filename:
        return jsonify({"error": "No image selected."}), 400
    result = describe_image(image)
    save_event("vision", result)
    return jsonify({"result": result, "mode": "local-demo"})

@app.get("/api/phrases")
def phrases():
    return jsonify({"phrases": get_phrase()})

@app.post("/api/sos")
def sos():
    data = request.get_json(silent=True) or {}
    result = create_sos_event(data.get("message", "I need assistance."))
    save_event("sos-demo", result)
    return jsonify(result)

@app.get("/api/device")
def device():
    return jsonify(device_status())

@app.post("/api/device")
def device_update():
    data = request.get_json(silent=True) or {}
    result = update_device(data)
    save_event("iot-demo", result)
    return jsonify(result)

@app.get("/api/events")
def events():
    return jsonify({"events": get_events(limit=20)})

@app.errorhandler(413)
def too_large(_error):
    return jsonify({"error": "Image is too large. Maximum size is 8 MB."}), 413

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")
