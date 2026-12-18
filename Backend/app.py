from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from routes.tickets import tickets_bp
from routes.masters import masters_bp
from routes.auth import auth_bp
from db import pool
from routes.storage import storage_bp

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)

app.register_blueprint(tickets_bp)
app.register_blueprint(masters_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(storage_bp)


if __name__ == '__main__':
    try:
        conn = pool.getconn()
        pool.putconn(conn)
        print("✅ PostgreSQL connected")
    except Exception as e:
        print(f"❌ PostgreSQL connection failed: {e}")
    app.run(debug=Config.DEBUG, port=Config.PORT)