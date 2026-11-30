from datetime import datetime, timezone

_state = {
    "connected": True,
    "device_name": "ACCESS AI ESP32 Demo",
    "battery": 87,
    "wifi": "Connected (simulation)",
    "sos_button": False,
    "vibration": False,
    "last_updated": None
}

def device_status():
    return dict(_state)

def update_device(data):
    allowed = {"sos_button", "vibration"}
    for key in allowed:
        if key in data:
            _state[key] = bool(data[key])
    _state["last_updated"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    return {"message": "Device simulation updated.", "device": dict(_state)}
