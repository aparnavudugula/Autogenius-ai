from flask import Blueprint, request
from sqlalchemy import func
from app.models import db, User, Vehicle, Recommendation, Favorite
from app.utils import auth_required

dash_bp = Blueprint("dashboard", __name__)


@dash_bp.route("/stats", methods=["GET"])
@auth_required
def stats():
    total_vehicles = Vehicle.query.count()
    if request.user.role == "admin":
        return {"success": True, "stats": {
            "total_vehicles": total_vehicles,
            "total_users": User.query.count(),
            "total_recommendations": Recommendation.query.count(),
            "total_favorites": Favorite.query.count(),
            "by_type": dict(db.session.query(Vehicle.vehicle_type, func.count())
                            .group_by(Vehicle.vehicle_type).all()),
            "by_fuel": dict(db.session.query(Vehicle.fuel_type, func.count())
                            .group_by(Vehicle.fuel_type).all()),
        }}
    recs = Recommendation.query.filter_by(user_id=request.user.id).count()
    favs = Favorite.query.filter_by(user_id=request.user.id).count()
    return {"success": True, "stats": {
        "total_vehicles": total_vehicles,
        "my_recommendations": recs,
        "my_favorites": favs,
        "recent_recommendations": [r.id for r in
            Recommendation.query.filter_by(user_id=request.user.id)
            .order_by(Recommendation.created_at.desc()).limit(5).all()],
    }}
