from flask import Blueprint, jsonify, request
from models import (
    create_ticket, get_all_tickets, get_ticket_with_master,
    update_ticket_status, assign_master_to_ticket,
)

tickets_bp = Blueprint('tickets', __name__, url_prefix='/api/tickets')

@tickets_bp.route('', methods=['POST'])
def create():
    data = request.get_json(silent=True) or {}
    if not data.get("client_name"):
        return jsonify({"error": "client_name is required"}), 422
    ticket = create_ticket(data)
    return jsonify(ticket), 201

@tickets_bp.route('', methods=['GET'])
def list_all():
    return jsonify(get_all_tickets()), 200

@tickets_bp.route('/<int:ticket_id>', methods=['GET'])
def get_one(ticket_id):
    ticket = get_ticket_with_master(ticket_id)
    if not ticket:
        return jsonify({"error": "Ticket not found"}), 404
    return jsonify(ticket), 200

@tickets_bp.route('/<int:ticket_id>/status', methods=['PATCH'])
def change_status(ticket_id):
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")
    if not new_status:
        return jsonify({"error": "status is required"}), 422
    ticket, error = update_ticket_status(ticket_id, new_status)
    if error:
        if "not found" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(ticket), 200

@tickets_bp.route('/<int:ticket_id>/assign', methods=['PATCH'])
def assign(ticket_id):
    data = request.get_json(silent=True) or {}
    master_id = data.get("master_id")
    ticket, error = assign_master_to_ticket(ticket_id, master_id)
    if error:
        if "not found" in error.lower() and "ticket" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(get_ticket_with_master(ticket_id)), 200