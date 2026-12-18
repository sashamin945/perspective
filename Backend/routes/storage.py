from flask import Blueprint, jsonify, request
from models import (
    create_equipment, get_all_equipment, get_equipment, update_equipment,
    delete_equipment, get_all_storage, get_storage,
    issue_equipment, return_equipment, get_movements,
)
from routes.auth_middleware import token_required, role_required

storage_bp = Blueprint('storage', __name__, url_prefix='/api')


@storage_bp.route('/equipment', methods=['POST'])
@token_required
@role_required('admin')
def create():
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "name is required"}), 422
    eq = create_equipment(data)
    return jsonify(eq), 201


@storage_bp.route('/equipment', methods=['GET'])
@token_required
def list_equipment():
    return jsonify(get_all_equipment()), 200


@storage_bp.route('/equipment/<int:equipment_id>', methods=['GET'])
@token_required
def get_one(equipment_id):
    eq = get_equipment(equipment_id)
    if not eq:
        return jsonify({"error": "Equipment not found"}), 404
    return jsonify(eq), 200


@storage_bp.route('/equipment/<int:equipment_id>', methods=['PATCH'])
@token_required
@role_required('admin')
def patch(equipment_id):
    data = request.get_json(silent=True) or {}
    eq, error = update_equipment(equipment_id, data)
    if error:
        if "not found" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(eq), 200


@storage_bp.route('/equipment/<int:equipment_id>', methods=['DELETE'])
@token_required
@role_required('admin')
def remove(equipment_id):
    result, error = delete_equipment(equipment_id)
    if error:
        return jsonify({"error": error}), 404
    return jsonify(result), 200


@storage_bp.route('/storage', methods=['GET'])
@token_required
def list_storage():
    return jsonify(get_all_storage()), 200


@storage_bp.route('/storage/<int:equipment_id>', methods=['GET'])
@token_required
def get_storage_one(equipment_id):
    storage = get_storage(equipment_id)
    if not storage:
        return jsonify({"error": "Storage record not found"}), 404
    return jsonify(storage), 200


@storage_bp.route('/movements/issue', methods=['POST'])
@token_required
@role_required('master')
def issue():
    data = request.get_json(silent=True) or {}
    equipment_id = data.get("equipment_id")
    if not equipment_id:
        return jsonify({"error": "equipment_id is required"}), 422
    storage, error = issue_equipment(
        equipment_id,
        data.get("person_name"),
        data.get("person_phone", ""),
        data.get("quantity"),
    )
    if error:
        return jsonify({"error": error}), 422
    return jsonify(storage), 200


@storage_bp.route('/movements/return', methods=['POST'])
@token_required
@role_required('master')
def do_return():
    data = request.get_json(silent=True) or {}
    equipment_id = data.get("equipment_id")
    if not equipment_id:
        return jsonify({"error": "equipment_id is required"}), 422
    storage, error = return_equipment(
        equipment_id,
        data.get("person_name"),
        data.get("person_phone", ""),
        data.get("quantity"),
    )
    if error:
        return jsonify({"error": error}), 422
    return jsonify(storage), 200


@storage_bp.route('/movements', methods=['GET'])
@token_required
def list_movements():
    equipment_id = request.args.get("equipment_id", type=int)
    return jsonify(get_movements(equipment_id)), 200