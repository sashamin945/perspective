from flask import Blueprint, jsonify, request
from models import create_master, get_all_masters, get_master, update_master
from routes.auth_middleware import token_required, role_required

masters_bp = Blueprint('masters', __name__, url_prefix='/api/masters')


@masters_bp.route('', methods=['POST'])
@token_required
@role_required('admin')
def create():
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "name is required"}), 422
    master = create_master(data)
    return jsonify(master), 201


@masters_bp.route('', methods=['GET'])
@token_required
def list_all():
    return jsonify(get_all_masters()), 200


@masters_bp.route('/<int:master_id>', methods=['GET'])
@token_required
def get_one(master_id):
    master = get_master(master_id)
    if not master:
        return jsonify({"error": "Master not found"}), 404
    return jsonify(master), 200


@masters_bp.route('/<int:master_id>', methods=['PATCH'])
@token_required
@role_required('admin')
def patch(master_id):
    data = request.get_json(silent=True) or {}
    master, error = update_master(master_id, data)
    if error:
        if "not found" in error.lower():
            return jsonify({"error": error}), 404
        return jsonify({"error": error}), 422
    return jsonify(master), 200