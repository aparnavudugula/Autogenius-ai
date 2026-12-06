from flask import Blueprint, request
from app.models import Vehicle

compare_bp = Blueprint("compare", __name__)


@compare_bp.route("", methods=["POST"])
def compare():
    data = request.get_json(silent=True) or {}
    ids = data.get("vehicle_ids") or []
    if not isinstance(ids, list) or not 2 <= len(ids) <= 3:
        return {"success": False, "message": "Provide 2 or 3 vehicle ids to compare"}, 400
    vehicles = [Vehicle.query.get(i) for i in ids]
    if any(v is None for v in vehicles):
        return {"success": False, "message": "One or more vehicles not found"}, 404
    items = [v.to_dict() for v in vehicles]

    metrics = {
        "price": min(items, key=lambda v: v["price"])["id"],
        "mileage": max(items, key=lambda v: v["mileage"])["id"],
        "max_speed": max(items, key=lambda v: v["max_speed"])["id"],
        "maintenance_cost": min(items, key=lambda v: v["maintenance_cost"])["id"],
        "seating_capacity": max(items, key=lambda v: v["seating_capacity"])["id"],
        "engine_capacity": max(items, key=lambda v: v["engine_capacity"])["id"],
    }
    best_overall = max(
        items,
        key=lambda v: (
            (1 - v["price"] / max(i["price"] for i in items)) +
            v["mileage"] / max(i["mileage"] for i in items) +
            v["max_speed"] / max(i["max_speed"] for i in items) +
            (1 - v["maintenance_cost"] / max(i["maintenance_cost"] for i in items))
        ))["id"]

    return {"success": True, "vehicles": items,
            "best_per_metric": metrics, "best_overall": best_overall}
