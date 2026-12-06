import jwt
from functools import wraps
from flask import request, current_app
from app.models import User


def make_token(user):
    payload = {"uid": user.id, "role": user.role, "email": user.email}
    return jwt.encode(payload, current_app.config["JWT_SECRET"], algorithm="HS256")


def get_current_user():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    try:
        payload = jwt.decode(header[7:], current_app.config["JWT_SECRET"], algorithms=["HS256"])
    except jwt.PyJWTError:
        return None
    return User.query.get(payload["uid"])


def auth_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return {"success": False, "message": "Authentication required"}, 401
        request.user = user
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return {"success": False, "message": "Authentication required"}, 401
        if user.role != "admin":
            return {"success": False, "message": "Admin access required"}, 403
        request.user = user
        return fn(*args, **kwargs)
    return wrapper


def is_admin():
    user = get_current_user()
    return bool(user and user.role == "admin")


def validate_email(email):
    import re
    return re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email or "")


def validate_vehicle_payload(data, partial=False):
    errors = []
    required = ["brand", "model", "vehicle_type", "price", "fuel_type", "mileage",
                "seating_capacity", "max_speed", "transmission", "engine_capacity",
                "maintenance_cost", "usage_type"]
    if not partial:
        for f in required:
            if data.get(f) in (None, ""):
                errors.append(f"Missing field: {f}")
    for f in ["price", "mileage", "max_speed", "engine_capacity", "maintenance_cost", "seating_capacity"]:
        v = data.get(f)
        if v is not None and not isinstance(v, (int, float)):
            errors.append(f"{f} must be numeric")
        elif v is not None and v < 0:
            errors.append(f"{f} must be non-negative")
    allowed_types = ["Hatchback", "Sedan", "SUV", "Bike", "Scooter", "EV"]
    if data.get("vehicle_type") and data["vehicle_type"] not in allowed_types:
        errors.append(f"vehicle_type must be one of {allowed_types}")
    return errors
