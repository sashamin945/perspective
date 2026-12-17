from flask import Blueprint, jsonify, request, current_app
from models import (
    seed_users,
    verify_temporary_credentials,
    set_permanent_password,
    verify_login,
    create_token,
    create_activation_token,
    decode_token,
    get_user,
)

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/seed', methods=['POST'])
def seed():
    users = seed_users()
    return jsonify({"message": "Test users created", "users": users}), 201


@auth_bp.route('/verify-temporary', methods=['POST'])
def verify_temporary():
    data = request.get_json(silent=True) or {}
    login = data.get("login")
    temp_password = data.get("temp_password")
    role = data.get("role")

    if not login or not temp_password or not role:
        return jsonify({"error": "login, temp_password and role are required"}), 400

    if role not in ["admin", "master"]:
        return jsonify({"error": "Invalid role"}), 400

    user, error = verify_temporary_credentials(login, temp_password, role)
    if error:
        return jsonify({"error": error}), 401

    activation_token = create_activation_token(
        user, current_app.config["JWT_SECRET"]
    )

    return jsonify({
        "activation_token": activation_token,
        "user": {
            "login": user["login"],
            "full_name": user["full_name"],
            "phone": user["phone"],
            "email": user["email"],
            "role": user["role"],
        }
    }), 200


@auth_bp.route('/set-password', methods=['POST'])
def set_password():
    data = request.get_json(silent=True) or {}
    activation_token = data.get("activation_token")
    password = data.get("password")
    password_confirm = data.get("password_confirm")

    if not activation_token or not password or not password_confirm:
        return jsonify({"error": "activation_token, password and password_confirm are required"}), 400

    payload = decode_token(activation_token, current_app.config["JWT_SECRET"])
    if not payload or payload.get("purpose") != "activation":
        return jsonify({"error": "Invalid or expired activation token"}), 401

    user_id = payload.get("user_id")
    user, error = set_permanent_password(user_id, password, password_confirm)
    if error:
        return jsonify({"error": error}), 422

    token = create_token(
        user,
        current_app.config["JWT_SECRET"],
        current_app.config["JWT_EXPIRATION_HOURS"],
    )

    return jsonify({
        "token": token,
        "user": {
            "id": user["id"],
            "login": user["login"],
            "full_name": user["full_name"],
            "email": user["email"],
            "phone": user["phone"],
            "role": user["role"],
        }
    }), 200


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    login_value = data.get("login")
    password = data.get("password")

    if not login_value or not password:
        return jsonify({"error": "login and password are required"}), 400

    user, error = verify_login(login_value, password)
    if error:
        return jsonify({"error": error}), 401

    token = create_token(
        user,
        current_app.config["JWT_SECRET"],
        current_app.config["JWT_EXPIRATION_HOURS"],
    )

    return jsonify({
        "token": token,
        "user": {
            "id": user["id"],
            "login": user["login"],
            "full_name": user["full_name"],
            "email": user["email"],
            "phone": user["phone"],
            "role": user["role"],
        }
    }), 200


@auth_bp.route('/me', methods=['GET'])
def me():
    from routes.auth_middleware import token_required
    return token_required(_me_handler)()


def _me_handler():
    from flask import request
    user = request.current_user
    return jsonify({
        "id": user["id"],
        "login": user["login"],
        "full_name": user["full_name"],
        "email": user["email"],
        "phone": user["phone"],
        "role": user["role"],
    }), 200