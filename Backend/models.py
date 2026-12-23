from datetime import datetime, timedelta
import jwt
from werkzeug.security import generate_password_hash, check_password_hash
from db import execute_query, execute_one, execute_insert_returning, execute_update_returning, execute_update

VALID_STATUSES = ["new", "assigned", "in_progress", "completed", "cancelled"]

ALLOWED_TRANSITIONS = {
    "new":         ["assigned", "cancelled"],
    "assigned":    ["in_progress", "cancelled"],
    "in_progress": ["completed", "cancelled"],
    "completed":   [],
    "cancelled":   [],
}

ALLOWED_TRANSITIONS_FOR_MASTER = {
    "assigned":    ["in_progress", "cancelled"],
    "in_progress": ["completed", "cancelled"],
    "completed":   [],
    "cancelled":   [],
}

def hash_password(password):
    return generate_password_hash(password)

def verify_password(password_hash, password):
    if not password_hash:
        return False
    return check_password_hash(password_hash, password)

def generate_ticket_number():
    row = execute_one("SELECT ticket_number FROM tickets ORDER BY id DESC LIMIT 1")
    if row:
        try:
            num = int(row["ticket_number"].split("-")[1]) + 1
        except:
            num = 1
    else:
        num = 1
    return f"T-{num:04d}"
def create_ticket(data):
    ticket_number = generate_ticket_number()

    return execute_insert_returning(
        """INSERT INTO tickets (
               ticket_number,
               title,
               client_name,
               client_phone,
               address,
               problem_text,
               priority,
               status
           )
           VALUES (%s, %s, %s, %s, %s, %s, %s, 'new')
           RETURNING *""",
        (
            ticket_number,
            data.get("title", ""),
            data.get("client_name") or data.get("customer", ""),
            data.get("client_phone") or data.get("phone", ""),
            data.get("address", ""),
            data.get("problem_text") or data.get("description", ""),
            data.get("priority", "normal")
        )
    )

def get_all_tickets():
    return execute_query(
        """SELECT t.*, m.name AS master_name
           FROM tickets t
           LEFT JOIN masters m ON t.master_id = m.id
           ORDER BY t.created_at DESC"""
    )

def get_ticket(ticket_id):
    return execute_one(
        """SELECT t.*, m.name AS master_name
           FROM tickets t
           LEFT JOIN masters m ON t.master_id = m.id
           WHERE t.id = %s""",
        (ticket_id,)
    )

def get_ticket_with_master(ticket_id):
    return execute_one(
        """SELECT t.*, m.name AS master_name
           FROM tickets t
           LEFT JOIN masters m ON t.master_id = m.id
           WHERE t.id = %s""",
        (ticket_id,)
    )

def get_my_tickets(master_id):
    return execute_query(
        """SELECT t.*, m.name AS master_name
           FROM tickets t
           LEFT JOIN masters m ON t.master_id = m.id
           WHERE t.master_id = %s AND t.status IN ('assigned', 'in_progress', 'completed', 'cancelled')
           ORDER BY t.created_at DESC""",
        (master_id,)
    )

def update_ticket_status(ticket_id, new_status):
    ticket = get_ticket(ticket_id)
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
    execute_update_returning(
        "UPDATE tickets SET status = %s WHERE id = %s RETURNING *",
        (new_status, ticket_id)
    )
    ticket["status"] = new_status
    return ticket, None

def update_my_ticket_status(ticket_id, master_id, new_status):
    ticket = get_ticket(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if ticket["master_id"] != master_id:
        return None, "Access denied. This ticket is not assigned to you"
    if new_status not in VALID_STATUSES:
        return None, f"Invalid status '{new_status}'"
    current = ticket["status"]
    allowed = ALLOWED_TRANSITIONS_FOR_MASTER.get(current, [])
    if new_status not in allowed:
        if allowed:
            msg = f"Cannot transition from '{current}' to '{new_status}'. Allowed: {', '.join(allowed)}"
        else:
            msg = f"Status '{current}' is final and cannot be changed"
        return None, msg
    execute_update_returning(
        "UPDATE tickets SET status = %s WHERE id = %s RETURNING *",
        (new_status, ticket_id)
    )
    ticket["status"] = new_status
    return ticket, None

def assign_master_to_ticket(ticket_id, master_id):
    ticket = get_ticket(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if master_id is None:
        return None, "master_id is required"
    master = execute_one("SELECT * FROM masters WHERE id = %s", (master_id,))
    if not master:
        return None, f"Master with id {master_id} not found"
    if not master["is_active"]:
        return None, f"Master '{master['name']}' is not active"
    new_status = "assigned" if ticket["status"] == "new" else ticket["status"]
    execute_update_returning(
        "UPDATE tickets SET master_id = %s, status = %s WHERE id = %s RETURNING *",
        (master_id, new_status, ticket_id)
    )
    return get_ticket_with_master(ticket_id), None

def respond_to_ticket(ticket_id, master_id):
    ticket = get_ticket(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if ticket["status"] != "new":
        return None, f"Cannot respond to ticket with status '{ticket['status']}'"
    master = execute_one("SELECT * FROM masters WHERE id = %s", (master_id,))
    if not master:
        return None, f"Master with id {master_id} not found"
    if not master["is_active"]:
        return None, f"Master '{master['name']}' is not active"
    execute_update_returning(
        "UPDATE tickets SET master_id = %s, status = 'assigned' WHERE id = %s RETURNING *",
        (master_id, ticket_id)
    )
    return get_ticket_with_master(ticket_id), None

def delete_ticket(ticket_id):
    ticket = get_ticket(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    execute_update_returning("DELETE FROM tickets WHERE id = %s RETURNING id", (ticket_id,))
    return {"deleted": True}, None

def delete_my_ticket(ticket_id, master_id):
    ticket = get_ticket(ticket_id)
    if not ticket:
        return None, "Ticket not found"
    if ticket["master_id"] != master_id:
        return None, "Access denied. This ticket is not assigned to you"
    execute_update_returning("DELETE FROM tickets WHERE id = %s RETURNING id", (ticket_id,))
    return {"deleted": True}, None

def create_master(data):
    return execute_insert_returning(
        """INSERT INTO masters (name, phone, is_active)
           VALUES (%s, %s, %s)
           RETURNING *""",
        (data["name"], data.get("phone", ""), data.get("is_active", True))
    )

def get_all_masters():
    return execute_query("SELECT * FROM masters ORDER BY id")

def get_master(master_id):
    return execute_one("SELECT * FROM masters WHERE id = %s", (master_id,))

def update_master(master_id, data):
    master = get_master(master_id)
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
    execute_update_returning(
        "UPDATE masters SET name = %s, phone = %s, is_active = %s WHERE id = %s RETURNING *",
        (master["name"], master["phone"], master["is_active"], master_id)
    )
    return master, None

def seed_users():
    test_users = [
        {"login": "admin001", "full_name": "Иванов Иван Иванович", "phone": "+79991111111",
         "email": "ivanov@company.ru", "role": "admin", "temp_password": "TEMP-ADMIN-001"},
        {"login": "admin002", "full_name": "Смирнова Анна Сергеевна", "phone": "+79994444444",
         "email": "smirnova@company.ru", "role": "admin", "temp_password": "TEMP-ADMIN-002"},
        {"login": "admin003", "full_name": "Волкова Мария Ивановна", "phone": "+79996666666",
         "email": "volkova@company.ru", "role": "admin", "temp_password": "TEMP-ADMIN-003"},

        {"login": "master001", "full_name": "Петров Петр Петрович", "phone": "+79992222222",
         "email": "petrov@company.ru", "role": "master", "temp_password": "TEMP-MASTER-001"},
        {"login": "master002", "full_name": "Сидоров Сидор Сидорович", "phone": "+79993333333",
         "email": "sidorov@company.ru", "role": "master", "temp_password": "TEMP-MASTER-002"},
        {"login": "master003", "full_name": "Кузнецов Алексей Дмитриевич", "phone": "+79995555555",
         "email": "kuznetsov@company.ru", "role": "master", "temp_password": "TEMP-MASTER-003"},
        {"login": "master004", "full_name": "Новиков Дмитрий Олегович", "phone": "+79997777777",
         "email": "novikov@company.ru", "role": "master", "temp_password": "TEMP-MASTER-004"},
    ]
    created = []
    for u in test_users:
        existing = execute_one("SELECT id FROM users WHERE login = %s", (u["login"],))
        if existing:
            continue
        execute_insert_returning(
            """INSERT INTO users (login, full_name, phone, email, role, temp_password_hash, temp_password_used)
               VALUES (%s, %s, %s, %s, %s, %s, FALSE)
               RETURNING id""",
            (u["login"], u["full_name"], u["phone"], u["email"], u["role"],
             hash_password(u["temp_password"]))
        )
        created.append(u)

    for u in created:
        if u["role"] == "master":
            master = execute_one("SELECT id FROM masters WHERE name = %s", (u["full_name"],))
            if master:
                execute_update_returning(
                    "UPDATE users SET master_id = %s WHERE login = %s RETURNING *",
                    (master["id"], u["login"])
                )
    return created

def get_user_by_login(login):
    return execute_one("SELECT * FROM users WHERE login = %s", (login,))

def get_user(user_id):
    return execute_one("SELECT * FROM users WHERE id = %s", (user_id,))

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
    user = get_user(user_id)
    if not user:
        return None, "User not found"
    if user["password_hash"]:
        return None, "Permanent password already set"
    execute_update_returning(
        """UPDATE users SET password_hash = %s, temp_password_used = TRUE, temp_password_hash = NULL
           WHERE id = %s RETURNING *""",
        (hash_password(password), user_id)
    )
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

def create_equipment(data):
    eq = execute_insert_returning(
        """INSERT INTO equipment (name, article, category)
           VALUES (%s, %s, %s) RETURNING *""",
        (data["name"], data.get("article", ""), data.get("category", ""))
    )
    execute_insert_returning(
        """INSERT INTO storage (equipment_id, quantity)
           VALUES (%s, %s) RETURNING *""",
        (eq["id"], int(data.get("quantity", 0)))
    )
    eq["quantity"] = int(data.get("quantity", 0))
    return eq

def get_all_equipment():
    return execute_query("SELECT * FROM equipment ORDER BY id")

def get_equipment(equipment_id):
    return execute_one("SELECT * FROM equipment WHERE id = %s", (equipment_id,))

def update_equipment(equipment_id, data):
    eq = get_equipment(equipment_id)
    if not eq:
        return None, "Equipment not found"
    name = data.get("name", eq["name"])
    article = data.get("article", eq["article"])
    category = data.get("category", eq["category"])
    if not name:
        return None, "name cannot be empty"
    execute_update_returning(
        """UPDATE equipment SET name=%s, article=%s, category=%s
           WHERE id=%s RETURNING *""",
        (name, article, category, equipment_id)
    )
    if "quantity" in data:
        execute_update_returning(
            "UPDATE storage SET quantity=%s WHERE equipment_id=%s RETURNING *",
            (int(data["quantity"]), equipment_id)
        )
    return get_storage(equipment_id), None

def delete_equipment(equipment_id):
    eq = get_equipment(equipment_id)
    if not eq:
        return None, "Equipment not found"
    execute_update_returning("DELETE FROM equipment WHERE id=%s RETURNING id", (equipment_id,))
    return {"deleted": True}, None

def get_all_storage():
    return execute_query(
        """SELECT e.id AS equipment_id, e.name, e.article, e.category, s.quantity
           FROM equipment e
           JOIN storage s ON s.equipment_id = e.id
           ORDER BY e.id"""
    )

def get_storage(equipment_id):
    return execute_one(
        """SELECT e.id AS equipment_id, e.name, e.article, e.category, s.quantity
           FROM equipment e
           JOIN storage s ON s.equipment_id = e.id
           WHERE e.id = %s""",
        (equipment_id,)
    )

def issue_equipment(equipment_id, person_name, person_phone, quantity):
    if not person_name:
        return None, "person_name is required"
    if quantity is None or int(quantity) <= 0:
        return None, "quantity must be greater than 0"
    quantity = int(quantity)

    updated = execute_update_returning(
        """UPDATE storage SET quantity = quantity - %s
           WHERE equipment_id = %s AND quantity >= %s
           RETURNING equipment_id, quantity""",
        (quantity, equipment_id, quantity)
    )
    if not updated:
        current = get_storage(equipment_id)
        if not current:
            return None, "Equipment not found"
        if current["quantity"] < quantity:
            return None, f"Not enough stock. Available: {current['quantity']}"
        return None, "Operation failed"

    execute_insert_returning(
        """INSERT INTO movements (equipment_id, movement_type, person_name, person_phone, quantity)
           VALUES (%s, 'issue', %s, %s, %s) RETURNING *""",
        (equipment_id, person_name, person_phone, quantity)
    )
    return get_storage(equipment_id), None

def return_equipment(equipment_id, person_name, person_phone, quantity):
    if not person_name:
        return None, "person_name is required"
    if quantity is None or int(quantity) <= 0:
        return None, "quantity must be greater than 0"
    quantity = int(quantity)

    current = get_storage(equipment_id)
    if not current:
        return None, "Equipment not found"

    execute_update_returning(
        """UPDATE storage SET quantity = quantity + %s
           WHERE equipment_id = %s RETURNING equipment_id, quantity""",
        (quantity, equipment_id)
    )
    execute_insert_returning(
        """INSERT INTO movements (equipment_id, movement_type, person_name, person_phone, quantity)
           VALUES (%s, 'return', %s, %s, %s) RETURNING *""",
        (equipment_id, person_name, person_phone, quantity)
    )
    return get_storage(equipment_id), None

def get_movements(equipment_id=None):
    if equipment_id:
        return execute_query(
            """SELECT m.*, e.name AS equipment_name
               FROM movements m
               JOIN equipment e ON e.id = m.equipment_id
               WHERE m.equipment_id = %s
               ORDER BY m.created_at DESC""",
            (equipment_id,)
        )
    return execute_query(
        """SELECT m.*, e.name AS equipment_name
           FROM movements m
           JOIN equipment e ON e.id = m.equipment_id
           ORDER BY m.created_at DESC"""
    )