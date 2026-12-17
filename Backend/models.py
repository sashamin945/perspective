from datetime import datetime, timedelta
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
    if ticket["status"] == "new":
        ticket["status"] = "assigned"
    return ticket, None

def respond_to_ticket(ticket_id, master_id):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if ticket["status"] != "new":
        return None, f"Cannot respond to ticket with status '{ticket['status']}'"
    master = masters_db.get(master_id)
    if not master:
        return None, f"Master with id {master_id} not found"
    if not master.get("is_active", False):
        return None, f"Master '{master['name']}' is not active"
    ticket["master_id"] = master_id
    ticket["status"] = "assigned"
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

    from datetime import datetime, timedelta
import threading
import jwt
from werkzeug.security import generate_password_hash, check_password_hash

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

users_db = {}
next_user_id = 1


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
    if ticket["status"] == "new":
        ticket["status"] = "assigned"
    return ticket, None


def respond_to_ticket(ticket_id, master_id):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if ticket["status"] != "new":
        return None, f"Cannot respond to ticket with status '{ticket['status']}'"
    master = masters_db.get(master_id)
    if not master:
        return None, f"Master with id {master_id} not found"
    if not master.get("is_active", False):
        return None, f"Master '{master['name']}' is not active"
    ticket["master_id"] = master_id
    ticket["status"] = "assigned"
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


def hash_password(password):
    return generate_password_hash(password)


def verify_password(password_hash, password):
    if not password_hash:
        return False
    return check_password_hash(password_hash, password)


def seed_users():
    global next_user_id
    test_users = [
        {
            "login": "admin001",
            "full_name": "Иванов Иван Иванович",
            "phone": "+79991111111",
            "email": "ivanov@company.ru",
            "role": "admin",
            "temp_password": "TEMP-ADMIN-001",
        },
        {
            "login": "master001",
            "full_name": "Петров Петр Петрович",
            "phone": "+79992222222",
            "email": "petrov@company.ru",
            "role": "master",
            "temp_password": "TEMP-MASTER-001",
        },
        {
            "login": "master002",
            "full_name": "Сидоров Сидор Сидорович",
            "phone": "+79993333333",
            "email": "sidorov@company.ru",
            "role": "master",
            "temp_password": "TEMP-MASTER-002",
        },
    ]
    for u in test_users:
        user = {
            "id": next_user_id,
            "login": u["login"],
            "full_name": u["full_name"],
            "phone": u["phone"],
            "email": u["email"],
            "role": u["role"],
            "temp_password_hash": hash_password(u["temp_password"]),
            "password_hash": None,
            "temp_password_used": False,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }
        users_db[next_user_id] = user
        next_user_id += 1
    return test_users


def get_user_by_login(login):
    for u in users_db.values():
        if u["login"] == login:
            return u
    return None


def get_user(user_id):
    return users_db.get(user_id)


def verify_temporary_credentials(login, temp_password, role):
    user = get_user_by_login(login)
    if not user:
        return None, "User not found"
    if user["role"] != role:
        return None, f"This account is for '{user['role']}' role, not '{role}'"
    if user["temp_password_used"]:
        return None, "Temporary password already used. Please login with your permanent password"
    if not verify_password(user["temp_password_hash"], temp_password):
        return None, "Invalid temporary password"
    return user, None


def set_permanent_password(user_id, password, password_confirm):
    if password != password_confirm:
        return None, "Passwords do not match"
    if len(password) < 6:
        return None, "Password must be at least 6 characters"
    user = users_db.get(user_id)
    if not user:
        return None, "User not found"
    if user["password_hash"]:
        return None, "Permanent password already set"
    user["password_hash"] = hash_password(password)
    user["temp_password_used"] = True
    user["temp_password_hash"] = None
    return user, None


def verify_login(login, password):
    user = get_user_by_login(login)
    if not user:
        return None, "Invalid credentials"
    if not user["password_hash"]:
        return None, "Account not activated. Please set your permanent password first"
    if not verify_password(user["password_hash"], password):
        return None, "Invalid credentials"
    return user, None


def create_token(user, secret, expiration_hours):
    payload = {
        "user_id": user["id"],
        "login": user["login"],
        "full_name": user["full_name"],
        "role": user["role"],
        "exp": datetime.utcnow() + timedelta(hours=expiration_hours),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def create_activation_token(user, secret):
    payload = {
        "user_id": user["id"],
        "purpose": "activation",
        "exp": datetime.utcnow() + timedelta(minutes=15),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def decode_token(token, secret):
    try:
        return jwt.decode(token, secret, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None