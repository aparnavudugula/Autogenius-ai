from flask import Blueprint, request
from app.models import db, Favorite
from app.utils import auth_required

fav_bp = Blueprint("favorites", __name__)


@fav_bp.route("", methods=["POST"])
@auth_required
def add_favorite():
    data = request.get_json(silent=True) or {}
    vid = data.get("vehicle_id")
    if not vid:
        return {"success": False, "message": "vehicle_id is required"}, 400
    existing = Favorite.query.filter_by(user_id=request.user.id, vehicle_id=vid).first()
    if existing:
        return {"success": True, "message": "Already in favorites"}
    fav = Favorite(user_id=request.user.id, vehicle_id=vid)
    db.session.add(fav)
    db.session.commit()
    return {"success": True, "favorite": {"id": fav.id, "vehicle_id": vid}}, 201


@fav_bp.route("", methods=["GET"])
@auth_required
def list_favorites():
    favs = Favorite.query.filter_by(user_id=request.user.id).all()
    return {"success": True,
            "favorites": [{"id": f.id, "vehicle": f.vehicle.to_dict()} for f in favs]}


@fav_bp.route("/<int:fid>", methods=["DELETE"])
@auth_required
def delete_favorite(fid):
    fav = Favorite.query.filter_by(id=fid, user_id=request.user.id).first()
    if not fav:
        return {"success": False, "message": "Favorite not found"}, 404
    db.session.delete(fav)
    db.session.commit()
    return {"success": True, "message": "Removed from favorites"}
