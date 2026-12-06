import json
import os
import traceback
import requests as http
from flask import Blueprint, request, current_app
from app.models import db, Recommendation
from app.utils import auth_required, get_current_user

rec_bp = Blueprint("recommendations", __name__)

VALID = {
    "vehicle_type": ["Any", "Car", "SUV", "Sedan", "Hatchback", "Bike", "Scooter", "EV"],
    "fuel_type": ["Any", "Petrol", "Diesel", "Electric", "Hybrid", "CNG"],
    "transmission": ["Any", "Manual", "Automatic"],
    "primary_usage": ["City", "Highway", "Both"],
}


@rec_bp.route("", methods=["POST"])
def create_recommendation():
    data = request.get_json(silent=True) or {}
    current_app.logger.info("recommendation request from %s: %s",
                            request.remote_addr, json.dumps(data, default=str))
    try:
        bmin = float(data.get("budget_min") or 0)
        bmax = float(data.get("budget_max") or 0)
    except (TypeError, ValueError):
        current_app.logger.warning("recommendation rejected: non-numeric budget %r/%r",
                                   data.get("budget_min"), data.get("budget_max"))
        return {"success": False, "message": "Budget values must be numeric"}, 400
    if bmin < 0 or bmax <= 0 or bmax < bmin:
        current_app.logger.warning("recommendation rejected: invalid budget %s-%s", bmin, bmax)
        return {"success": False, "message": "Invalid budget range"}, 400
    for field, allowed in VALID.items():
        if data.get(field) and data[field] not in allowed:
            current_app.logger.warning("recommendation rejected: %s=%r not in %s",
                                        field, data.get(field), allowed)
            return {"success": False,
                    "message": f"{field} must be one of {allowed}"}, 400
    if data.get("seating_capacity") and not 1 <= int(data["seating_capacity"]) <= 8:
        return {"success": False, "message": "Seating capacity must be 1-8"}, 400

    try:
        payload = current_app.engine.recommend(data, top_n=5)
    except ValueError as e:
        current_app.logger.warning("recommendation engine rejected input: %s", e)
        return {"success": False, "message": str(e)}, 400
    except Exception:
        current_app.logger.error("recommendation engine crashed:\n%s",
                                 traceback.format_exc())
        return {"success": False,
                "message": "The recommendation engine failed while processing your "
                           "preferences. Please try again."}, 500

    # optional AI explanation with rule-based fallback
    payload["ai_explanation"] = _ai_explanation(data, payload["results"])

    # save history if logged in (must never break the recommendation itself)
    user = get_current_user()
    if user:
        try:
            rec = Recommendation(
                user_id=user.id,
                preferences=json.dumps(data),
                results=json.dumps(payload["results"]))
            db.session.add(rec)
            db.session.commit()
        except Exception:
            current_app.logger.error("failed to save recommendation history:\n%s",
                                     traceback.format_exc())
            db.session.rollback()

    current_app.logger.info("recommendation delivered: %d results, budget_relaxed=%s",
                             len(payload["results"]), payload.get("budget_relaxed"))
    return {"success": True, **payload}


@rec_bp.route("/history", methods=["GET"])
@auth_required
def history():
    recs = (Recommendation.query.filter_by(user_id=request.user.id)
            .order_by(Recommendation.created_at.desc()).limit(20).all())
    return {"success": True, "history": [r.to_dict() for r in recs]}


def _ai_explanation(prefs, results):
    fallback = []
    for r in results[:3]:
        fallback.append(
            f"{r['brand']} {r['model']} scores {r['match_score']}% because it "
            f"fits your budget (₹{r['price']:,.0f}), offers "
            f"{'km/charge' if r['fuel_type']=='Electric' else 'km/l'} of {r['mileage']:.0f}, "
            f"and matches your usage profile as a {r['usage_type'].lower()} vehicle.")
    text = " ".join(fallback)

    key = current_app.config.get("OPENAI_API_KEY") or os.environ.get("OPENAI_API_KEY")
    if not key:
        return {"source": "rule-based", "text": text}
    try:
        prompt = (f"Explain in 3 short bullet points why these vehicles were recommended "
                  f"for a buyer with these preferences: {prefs}. Vehicles: "
                  + "; ".join(f"{r['brand']} {r['model']} ({r['match_score']}% match)" for r in results))
        resp = http.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}"},
            json={"model": "gpt-3.5-turbo", "messages": [{"role": "user", "content": prompt}],
                  "max_tokens": 200},
            timeout=10)
        out = resp.json()["choices"][0]["message"]["content"]
        return {"source": "openai", "text": out}
    except Exception:
        return {"source": "rule-based", "text": text}
