from datetime import datetime
import threading

VALID_STATUSES = ["new", "assigned", "in_progress", "completed", "cancelled"]

ALLOWED_TRANSITIONS = {
    "new":         ["assigned", "cancelled"],
    "assigned":    ["in_progress", "cancelled"],
    "in_progress": ["completed", "cancelled"],
    "completed":   [],
    "cancelled":   [],
}

tickets_db = {}
ticket_counter = 0
next_ticket_id = 1
counter_lock = threading.Lock()

masters_db = {}
next_master_id = 1
master_lock = threading.Lock()

def next_ticket_number():
    global ticket_counter
    with counter_lock:
        ticket_counter += 1
        return f"T-{ticket_counter:04d}"

def create_ticket(data):
    global next_ticket_id
    ticket = {
        "id": next_ticket_id,
        "ticket_number": next_ticket_number(),
        "client_name": data["client_name"],
        "client_phone": data.get("client_phone", ""),
        "address": data.get("address", ""),
        "problem_text": data.get("problem_text", ""),
        "status": "new",
        "master_id": None,
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    tickets_db[next_ticket_id] = ticket
    next_ticket_id += 1
    return ticket

def get_all_tickets():
    return sorted(tickets_db.values(), key=lambda t: t["created_at"], reverse=True)

def get_ticket(ticket_id):
    return tickets_db.get(ticket_id)

def get_ticket_with_master(ticket_id):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return None
    result = dict(ticket)
    if ticket.get("master_id") is not None:
        master = masters_db.get(ticket["master_id"])
        result["master_name"] = master["name"] if master else None
    else:
        result["master_name"] = None
    return result

def update_ticket_status(ticket_id, new_status):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if new_status not in VALID_STATUSES:
        return None, f"Invalid status '{new_status}'"
    current = ticket["status"]
    allowed = ALLOWED_TRANSITIONS.get(current, [])
    if new_status not in allowed:
        if allowed:
            msg = f"Cannot transition from '{current}' to '{new_status}'. Allowed: {', '.join(allowed)}"
        else:
            msg = f"Status '{current}' is final and cannot be changed"
        return None, msg
    ticket["status"] = new_status
    return ticket, None

def assign_master_to_ticket(ticket_id, master_id):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if master_id is None:
        return None, "master_id is required"
    master = masters_db.get(master_id)
    if not master:
        return None, f"Master with id {master_id} not found"
    if not master.get("is_active", False):
        return None, f"Master '{master['name']}' is not active"
    ticket["master_id"] = master_id
    return ticket, None

def create_master(data):
    global next_master_id
    master = {
        "id": next_master_id,
        "name": data["name"],
        "phone": data.get("phone", ""),
        "is_active": data.get("is_active", True),
    }
    masters_db[next_master_id] = master
    next_master_id += 1
    return master

def get_all_masters():
    return list(masters_db.values())

def get_master(master_id):
    return masters_db.get(master_id)

def update_master(master_id, data):
    master = masters_db.get(master_id)
    if not master:
        return None, "Master not found"
    if "name" in data:
        if not data["name"]:
            return None, "name cannot be empty"
        master["name"] = data["name"]
    if "phone" in data:
        master["phone"] = data["phone"]
    if "is_active" in data:
        master["is_active"] = bool(data["is_active"])
    return master, None