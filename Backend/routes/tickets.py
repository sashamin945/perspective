from flask import Blueprint, jsonify, request
from models import (
    create_ticket, get_all_tickets, get_ticket_with_master, get_my_tickets,
    update_ticket_status, update_my_ticket_status,
    assign_master_to_ticket, respond_to_ticket,
    delete_ticket, delete_my_ticket,
)
from routes.auth_middleware import token_required, role_required

tickets_bp = Blueprint('tickets', __name__, url_prefix='/api/tickets')

@tickets_bp.route('', methods=['POST'])
@token_required
@role_required('admin')
def create():
    data = request.get_json(silent=True) or {}
    if not data.get("client_name"):
        return jsonify({"error": "client_name is required"}), 422
    ticket = create_ticket(data)
    return jsonify(ticket), 201

@tickets_bp.route('', methods=['GET'])
@token_required
def list_all():
    user = request.current_user
    status_filter = request.args.get("status")
    tickets = get_all_tickets()

    if user["role"] == "master":
        master_id = user.get("master_id")

        tickets = [
            t for t in tickets
            if t["status"] == "new"
            or (
                t["master_id"] == master_id
                and t["status"] in ["assigned", "in_progress", "completed", "cancelled"]
            )
        ]

    if status_filter:
        tickets = [t for t in tickets if t["status"] == status_filter]

    return jsonify(tickets), 200

@tickets_bp.route('/my', methods=['GET'])
@token_required
@role_required('master')
def my_tickets():
    user = request.current_user
    return jsonify(get_my_tickets(user.get("master_id"))), 200

@tickets_bp.route('/<int:ticket_id>', methods=['GET'])
@token_required
def get_one(ticket_id):
    user = request.current_user
    ticket = get_ticket_with_master(ticket_id)
    if not ticket:
        return jsonify({"error": "Ticket not found"}), 404
    if user["role"] == "master" and ticket.get("master_id") != user.get("master_id"):
        return jsonify({"error": "Access denied"}), 403
    return jsonify(ticket), 200

@tickets_bp.route('/<int:ticket_id>', methods=['DELETE'])
@token_required
@role_required('admin')
def remove(ticket_id):
    result, error = delete_ticket(ticket_id)
    if error:
        return jsonify({"error": error}), 404
    return jsonify(result), 200

@tickets_bp.route('/my/<int:ticket_id>', methods=['DELETE'])
@token_required
@role_required('master')
def remove_my(ticket_id):
    user = request.current_user
    result, error = delete_my_ticket(ticket_id, user.get("master_id"))
    if error:
        if "not found" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 403
    return jsonify(result), 200

@tickets_bp.route('/<int:ticket_id>/status', methods=['PATCH'])
@token_required
@role_required('admin')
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

@tickets_bp.route('/my/<int:ticket_id>/status', methods=['PATCH'])
@token_required
@role_required('master')
def change_my_status(ticket_id):
    user = request.current_user
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")
    if not new_status:
        return jsonify({"error": "status is required"}), 422
    ticket, error = update_my_ticket_status(ticket_id, user.get("master_id"), new_status)
    if error:
        if "not found" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(ticket), 200

@tickets_bp.route('/<int:ticket_id>/assign', methods=['PATCH'])
@token_required
@role_required('admin')
def assign(ticket_id):
    data = request.get_json(silent=True) or {}
    master_id = data.get("master_id")
    ticket, error = assign_master_to_ticket(ticket_id, master_id)
    if error:
        if "not found" in error.lower() and "ticket" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(ticket), 200

@tickets_bp.route('/<int:ticket_id>/respond', methods=['POST'])
@token_required
@role_required('master')
def respond(ticket_id):
    user = request.current_user
    master_id = user.get("master_id")
    if not master_id:
        return jsonify({"error": "User is not linked to a master profile"}), 403
    ticket, error = respond_to_ticket(ticket_id, master_id)
    if error:
        if "not found" in error.lower() and "ticket" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(ticket), 200