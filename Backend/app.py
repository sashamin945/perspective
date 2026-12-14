from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import threading

app = Flask(__name__)
CORS(app)

VALID_STATUSES = ["new", "assigned", "in_progress", "completed", "cancelled"]

tickets_db = {}
ticket_counter = 0
next_ticket_id = 1
counter_lock = threading.Lock()

def next_ticket_number():
    global ticket_counter
    with counter_lock:
        ticket_counter += 1
        return f"T-{ticket_counter:04d}"

@app.route('/api/hello', methods=['GET'])
def hello():
    return jsonify({"message": "Hello from Flask backend!"})

@app.route('/api/tickets', methods=['POST'])
def create_ticket():
    global next_ticket_id
    data = request.get_json(silent=True) or {}
    if not data.get("client_name"):
        return jsonify({"error": "client_name is required"}), 422
    ticket = {
        "id": next_ticket_id,
        "ticket_number": next_ticket_number(),
        "client_name": data["client_name"],
        "client_phone": data.get("client_phone", ""),
        "address": data.get("address", ""),
        "problem_text": data.get("problem_text", ""),
        "status": "new",
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    tickets_db[next_ticket_id] = ticket
    next_ticket_id += 1
    return jsonify(ticket), 201

@app.route('/api/tickets', methods=['GET'])
def list_tickets():
    items = sorted(tickets_db.values(), key=lambda t: t["created_at"], reverse=True)
    return jsonify(items), 200

@app.route('/api/tickets/<int:ticket_id>', methods=['GET'])
def get_ticket(ticket_id):
    ticket = tickets_db.get(ticket_id)
    if not ticket:
        return jsonify({"error": "Ticket not found"}), 404
    return jsonify(ticket), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)