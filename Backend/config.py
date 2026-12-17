class Config:
    DEBUG = True
    PORT = 5000
    CORS_ORIGINS = ["http://localhost:3000", "http://localhost:5173"]
    JWT_SECRET = "your-super-secret-key-change-in-production"
    JWT_EXPIRATION_HOURS = 24