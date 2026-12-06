import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "autogenius-dev-secret-key-please-change-in-production-2024")
    SQLALCHEMY_DATABASE_URI = "sqlite:///" + os.path.join(BASE_DIR, "autogenius.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET = os.environ.get("JWT_SECRET", SECRET_KEY)
    OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")  # optional
    DATASET_PATH = os.path.join(BASE_DIR, "dataset", "vehicles.csv")
