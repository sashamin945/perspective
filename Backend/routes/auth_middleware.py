from functools import wraps
from flask import request, jsonify, current_app
from models import decode_token, get_user


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({"error": "Token is missing"}), 401

        token = auth_header.split(" ", 1)[1]
        payload = decode_token(token, current_app.config["JWT_SECRET"])
        if not payload:
            return jsonify({"error": "Token is invalid or expired"}), 401

        user = get_user(payload["user_id"])
        if not user:
            return jsonify({"error": "User not found"}), 401

        request.current_user = user
        request.token_payload = payload
        return f(*args, **kwargs)
    return decorated


def role_required(*allowed_roles):
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            user = getattr(request, "current_user", None)
            if not user:
                return jsonify({"error": "Authentication required"}), 401
            if user["role"] not in allowed_roles:
                return jsonify({
                    "error": f"Access denied. Required role: {', '.join(allowed_roles)}"
                }), 403
            return f(*args, **kwargs)
        return decorated
    return decorator