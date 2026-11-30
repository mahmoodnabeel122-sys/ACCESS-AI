from datetime import datetime, timezone
import uuid

def create_sos_event(message):
    """Creates a local demo event only. It does not contact emergency services."""
    return {
        "alert_id": str(uuid.uuid4())[:8].upper(),
        "status": "DEMO ALERT CREATED",
        "message": str(message)[:300],
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "notice": "Simulation only: no SMS, call, GPS sharing, or emergency dispatch occurred."
    }
