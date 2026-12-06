from flask import Blueprint, request
from app.models import db, User
from app.utils import make_token, get_current_user, auth_required, validate_email

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if len(name) < 2:
        return {"success": False, "message": "Name must be at least 2 characters"}, 400
    if not validate_email(email):
        return {"success": False, "message": "Invalid email address"}, 400
    if len(password) < 6:
        return {"success": False, "message": "Password must be at least 6 characters"}, 400
    if User.query.filter_by(email=email).first():
        return {"success": False, "message": "Email already registered"}, 409
    user = User(name=name, email=email, role="user")
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return {"success": True, "token": make_token(user), "user": user.to_dict()}, 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(data.get("password") or ""):
        return {"success": False, "message": "Invalid email or password"}, 401
    return {"success": True, "token": make_token(user), "user": user.to_dict()}


@auth_bp.route("/profile", methods=["GET"])
@auth_required
def profile():
    return {"success": True, "user": request.user.to_dict()}
