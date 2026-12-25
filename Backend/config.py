class Config:
    DEBUG = True
    PORT = 5000
    CORS_ORIGINS = ["http://localhost:3000", "http://localhost:5173", "http://localhost:4173"]
    JWT_SECRET = "your-super-secret-key-change-in-production"
    JWT_EXPIRATION_HOURS = 24

    DB_HOST = "localhost"
    DB_PORT = 5432
    DB_NAME = "crm_app"
    DB_USER = "postgres"
    DB_PASSWORD = "123"