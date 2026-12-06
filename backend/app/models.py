from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default="user")  # user | admin
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    recommendations = db.relationship("Recommendation", backref="user", lazy=True)
    favorites = db.relationship("Favorite", backref="user", lazy=True)

    def set_password(self, pw):
        self.password_hash = generate_password_hash(pw)

    def check_password(self, pw):
        return check_password_hash(self.password_hash, pw)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email, "role": self.role}


class Vehicle(db.Model):
    __tablename__ = "vehicles"
    id = db.Column(db.Integer, primary_key=True)
    brand = db.Column(db.String(80), nullable=False)
    model = db.Column(db.String(120), nullable=False)
    vehicle_type = db.Column(db.String(40), nullable=False)
    price = db.Column(db.Float, nullable=False)
    fuel_type = db.Column(db.String(20), nullable=False)
    mileage = db.Column(db.Float, nullable=False)
    seating_capacity = db.Column(db.Integer, nullable=False)
    max_speed = db.Column(db.Float, nullable=False)
    transmission = db.Column(db.String(20), nullable=False)
    engine_capacity = db.Column(db.Float, nullable=False)
    maintenance_cost = db.Column(db.Float, nullable=False)
    usage_type = db.Column(db.String(20), nullable=False)
    estimated = db.Column(db.String(1), default="Y")
    advantages = db.Column(db.Text, default="")
    disadvantages = db.Column(db.Text, default="")

    def to_dict(self):
        return {
            "id": self.id, "brand": self.brand, "model": self.model,
            "vehicle_type": self.vehicle_type, "price": self.price,
            "fuel_type": self.fuel_type, "mileage": self.mileage,
            "seating_capacity": self.seating_capacity, "max_speed": self.max_speed,
            "transmission": self.transmission,
            "engine_capacity": self.engine_capacity,
            "maintenance_cost": self.maintenance_cost,
            "usage_type": self.usage_type, "estimated": self.estimated,
            "advantages": (self.advantages or "").split("|") if self.advantages else [],
            "disadvantages": (self.disadvantages or "").split("|") if self.disadvantages else [],
        }


class Recommendation(db.Model):
    __tablename__ = "recommendations"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    preferences = db.Column(db.Text, nullable=False)  # JSON string
    results = db.Column(db.Text, nullable=False)      # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self, with_results=True):
        import json
        d = {"id": self.id, "user_id": self.user_id,
             "preferences": json.loads(self.preferences),
             "created_at": self.created_at.isoformat()}
        if with_results:
            d["results"] = json.loads(self.results)
        return d


class Favorite(db.Model):
    __tablename__ = "favorites"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    vehicle_id = db.Column(db.Integer, db.ForeignKey("vehicles.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    vehicle = db.relationship("Vehicle")
