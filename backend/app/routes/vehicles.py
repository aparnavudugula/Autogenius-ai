from flask import Blueprint, request
from app.models import db, Vehicle
from app.utils import auth_required, admin_required, is_admin, validate_vehicle_payload
from flask import current_app

vehicles_bp = Blueprint("vehicles", __name__)


@vehicles_bp.route("", methods=["GET"])
def list_vehicles():
    q = Vehicle.query
    vehicle_type = request.args.get("type")
    fuel = request.args.get("fuel")
    brand = request.args.get("brand")
    min_price = request.args.get("min_price", type=float)
    max_price = request.args.get("max_price", type=float)
    search = request.args.get("q")
    if vehicle_type:
        q = q.filter(Vehicle.vehicle_type.ilike(vehicle_type))
    if fuel:
        q = q.filter(Vehicle.fuel_type.ilike(fuel))
    if brand:
        q = q.filter(Vehicle.brand.ilike(f"%{brand}%"))
    if min_price is not None:
        q = q.filter(Vehicle.price >= min_price)
    if max_price is not None:
        q = q.filter(Vehicle.price <= max_price)
    if search:
        q = q.filter(Vehicle.model.ilike(f"%{search}%"))
    sort = request.args.get("sort")
    if sort == "price_asc":
        q = q.order_by(Vehicle.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Vehicle.price.desc())
    elif sort == "mileage_desc":
        q = q.order_by(Vehicle.mileage.desc())
    vehicles = q.all()
    return {"success": True, "count": len(vehicles),
            "vehicles": [v.to_dict() for v in vehicles]}


@vehicles_bp.route("/<int:vid>", methods=["GET"])
def get_vehicle(vid):
    v = Vehicle.query.get(vid)
    if not v:
        return {"success": False, "message": "Vehicle not found"}, 404
    return {"success": True, "vehicle": v.to_dict()}


@vehicles_bp.route("", methods=["POST"])
@admin_required
def add_vehicle():
    data = request.get_json(silent=True) or {}
    errors = validate_vehicle_payload(data)
    if errors:
        return {"success": False, "message": "; ".join(errors)}, 400
    v = Vehicle(
        brand=data["brand"], model=data["model"], vehicle_type=data["vehicle_type"],
        price=float(data["price"]), fuel_type=data["fuel_type"],
        mileage=float(data["mileage"]), seating_capacity=int(data["seating_capacity"]),
        max_speed=float(data["max_speed"]), transmission=data["transmission"],
        engine_capacity=float(data["engine_capacity"]),
        maintenance_cost=float(data["maintenance_cost"]),
        usage_type=data["usage_type"], estimated=data.get("estimated", "Y"),
        advantages=data.get("advantages", ""), disadvantages=data.get("disadvantages", ""),
    )
    db.session.add(v)
    db.session.commit()
    current_app.engine.refit()
    return {"success": True, "vehicle": v.to_dict()}, 201


@vehicles_bp.route("/<int:vid>", methods=["PUT"])
@admin_required
def update_vehicle(vid):
    v = Vehicle.query.get(vid)
    if not v:
        return {"success": False, "message": "Vehicle not found"}, 404
    data = request.get_json(silent=True) or {}
    errors = validate_vehicle_payload(data, partial=True)
    if errors:
        return {"success": False, "message": "; ".join(errors)}, 400
    for f in ["brand", "model", "vehicle_type", "fuel_type", "transmission",
              "usage_type", "advantages", "disadvantages", "estimated"]:
        if f in data and data[f] is not None:
            setattr(v, f, data[f])
    for f in ["price", "mileage", "max_speed", "engine_capacity", "maintenance_cost"]:
        if f in data and data[f] is not None:
            setattr(v, f, float(data[f]))
    if data.get("seating_capacity"):
        v.seating_capacity = int(data["seating_capacity"])
    db.session.commit()
    current_app.engine.refit()
    return {"success": True, "vehicle": v.to_dict()}


@vehicles_bp.route("/<int:vid>", methods=["DELETE"])
@admin_required
def delete_vehicle(vid):
    v = Vehicle.query.get(vid)
    if not v:
        return {"success": False, "message": "Vehicle not found"}, 404
    db.session.delete(v)
    db.session.commit()
    current_app.engine.refit()
    return {"success": True, "message": "Vehicle deleted"}
