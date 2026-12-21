import os
from flask import Flask
from flask_cors import CORS
from config import Config
from routes.tickets import tickets_bp
from routes.masters import masters_bp
from routes.auth import auth_bp
from routes.storage import storage_bp
from db import execute_script

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)


def init_db():
    sql_path = os.path.join(os.path.dirname(__file__), "init_db.sql")
    if not os.path.exists(sql_path):
        print(f"init_db.sql not found at {sql_path}")
        return
    with open(sql_path, "r", encoding="utf-8") as f:
        sql_script = f.read()
    try:
        execute_script(sql_script)
        print("Database tables initialized")
    except Exception as e:
        print(f"Database initialization failed: {e}")


init_db()

app.register_blueprint(tickets_bp)
app.register_blueprint(masters_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(storage_bp)

if __name__ == '__main__':
    app.run(debug=Config.DEBUG, port=Config.PORT)