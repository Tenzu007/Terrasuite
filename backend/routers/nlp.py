"""
NLP Command Parser — client-side intent matching + backend normalization.
Supports offline natural language commands for hotel staff.
"""
import re
from fastapi import APIRouter, Depends
import schemas
from auth import get_current_staff

router = APIRouter()

# Intent patterns: (regex, action, entity_group)
INTENT_PATTERNS = [
    # Check-in / Check-out
    (r"check.?in\s+(?:room\s*)?(\d+)", "checkin_room", "room"),
    (r"check.?out\s+(?:room\s*)?(\d+)", "checkout_room", "room"),
    (r"check.?in\s+(?:guest\s+)?(.+)", "checkin_guest", "guest"),

    # Room status
    (r"(?:block|maintenance|mark)\s+(?:room\s*)?(\d+)", "block_room", "room"),
    (r"(?:unblock|available|release)\s+(?:room\s*)?(\d+)", "unblock_room", "room"),
    (r"(?:status|info)\s+(?:of\s+)?(?:room\s*)?(\d+)", "room_status", "room"),

    # Guest search
    (r"(?:find|search|look\s+up)\s+(?:guest\s+)?(.+)", "find_guest", "guest"),
    (r"(?:guest|profile)\s+(.+)", "find_guest", "guest"),

    # Reservations
    (r"new\s+reservation", "new_reservation", None),
    (r"create\s+(?:a\s+)?(?:booking|reservation)", "new_reservation", None),
    (r"(?:list|show|view)\s+reservations?", "list_reservations", None),
    (r"cancel\s+reservation\s+#?(\d+)", "cancel_reservation", "reservation_id"),

    # Navigation
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?dashboard", "navigate", "dashboard"),
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?rooms?", "navigate", "rooms"),
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?guests?", "navigate", "guests"),
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?invoices?", "navigate", "invoices"),
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?predictor", "navigate", "predictor"),
    (r"(?:go\s+to|open|show|view)\s+(?:the\s+)?reservations?", "navigate", "reservations"),

    # Revenue
    (r"(?:show|view|revenue|earnings?)(?:\s+this)?\s+(?:week|month|today)", "show_revenue", None),
    (r"revenue\s+(?:stats?|figures?|data)", "show_revenue", None),

    # Invoices
    (r"generate\s+invoice\s+(?:for\s+)?(?:reservation\s+)?#?(\d+)", "generate_invoice", "reservation_id"),
    (r"new\s+invoice", "new_invoice", None),
]

DISPLAY_MESSAGES = {
    "checkin_room": "Opening check-in for room {entity}",
    "checkout_room": "Opening check-out for room {entity}",
    "checkin_guest": "Searching for guest '{entity}' to check in",
    "block_room": "Marking room {entity} as maintenance",
    "unblock_room": "Setting room {entity} back to available",
    "room_status": "Showing status for room {entity}",
    "find_guest": "Searching for guest '{entity}'",
    "new_reservation": "Opening new reservation form",
    "list_reservations": "Navigating to reservations",
    "cancel_reservation": "Cancelling reservation #{entity}",
    "navigate": "Navigating to {entity}",
    "show_revenue": "Opening revenue dashboard",
    "generate_invoice": "Generating invoice for reservation #{entity}",
    "new_invoice": "Opening invoice creation",
    "unknown": "I didn't understand that. Try: 'check in room 204', 'find guest John', 'block room 301'",
}


def parse_command(text: str) -> dict:
    text_lower = text.lower().strip()
    for pattern, action, entity_type in INTENT_PATTERNS:
        match = re.search(pattern, text_lower)
        if match:
            entity = match.group(1).strip() if entity_type and match.lastindex else None
            params = {}
            if entity_type == "room":
                params["room_number"] = entity
            elif entity_type == "guest":
                params["guest_name"] = entity
            elif entity_type == "reservation_id":
                params["reservation_id"] = entity
            elif action == "navigate":
                params["page"] = entity

            display = DISPLAY_MESSAGES.get(action, "").format(entity=entity or "")
            return {
                "action": action,
                "entity": entity,
                "params": params,
                "display_message": display,
                "confidence": 0.92,
            }

    return {
        "action": "unknown",
        "entity": None,
        "params": {},
        "display_message": DISPLAY_MESSAGES["unknown"],
        "confidence": 0.0,
    }


@router.post("/parse", response_model=schemas.NLPResponse)
def parse_nlp_command(data: schemas.NLPRequest):
    result = parse_command(data.text)
    return result
