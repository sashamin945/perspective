from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

mock_requests = [
    {
        "request_id": 101,
        "title": "Нужен ремонт крана",
        "city": "Москва",
        "date": "2026-12-11T15:30:00Z",
        "status": "actual"
    },
    {
        "request_id": 100,
        "title": "Починить розетку",
        "city": "Санкт-Петербург",
        "date": "2026-12-10T10:00:00Z",
        "status": "in_progress"
    },
    {
        "request_id": 99,
        "title": "Установить дверь",
        "city": "Казань",
        "date": "2026-12-09T14:20:00Z",
        "status": "completed"
    }
]

@app.route('/api/hello', methods=['GET'])
def hello():
    return jsonify({"message": "Hello from Flask backend!"})

@app.route('/api/requests', methods=['GET'])
def get_requests():
    return jsonify({
        "requests": mock_requests
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)