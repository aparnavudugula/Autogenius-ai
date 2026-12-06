"""
AutoGenius AI - KNN based vehicle recommendation engine.

Genuine machine learning: vehicles are vectorized (numeric feature scaling +
one-hot encoding), a scikit-learn NearestNeighbors model is fitted on the
full feature space, and user preferences are projected into the same space.
Candidate ranking combines KNN similarity (Euclidean distance) with a
weighted business-rule score. No randomness is used anywhere.

Note: implemented with numpy + scikit-learn directly (no pandas) so it runs
on environments where pandas' compiled extensions are unavailable.
"""
import numpy as np
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler

NUMERIC_COLS = ["price", "mileage", "seating_capacity", "max_speed",
                "engine_capacity", "maintenance_cost"]
CATEGORICAL = ["vehicle_type", "fuel_type", "transmission", "usage_type"]

# Blend between KNN similarity and weighted business constraints
W = {"knn": 0.45, "budget": 0.16, "mileage": 0.14, "usage": 0.08,
     "brand": 0.07, "performance": 0.06, "maintenance": 0.04}


class V:
    """Lightweight record for a vehicle."""
    __slots__ = NUMERIC_COLS + CATEGORICAL + ["id", "brand", "model", "estimated",
                                             "advantages", "disadvantages"]

    def __init__(self, d):
        for k in self.__slots__:
            setattr(self, k, d.get(k))


class RecommendationEngine:
    def __init__(self):
        self.vehicles = []
        self.scaler = None
        self.nn = None
        self.categorical_values = {c: [] for c in CATEGORICAL}

    # ---------- model preparation ----------
    def fit(self, vehicles=None):
        from app.models import Vehicle
        if vehicles is None:
            vehicles = Vehicle.query.all()
        self.vehicles = [V(v.to_dict()) for v in vehicles]
        if not self.vehicles:
            raise RuntimeError("No vehicles available to train the engine")
        self.vehicles = [v for v in self.vehicles
                         if all(getattr(v, c) is not None for c in NUMERIC_COLS + CATEGORICAL)]

        for c in CATEGORICAL:
            self.categorical_values[c] = sorted({str(getattr(v, c)) for v in self.vehicles})

        numeric = np.array([[float(getattr(v, c)) for c in NUMERIC_COLS]
                             for v in self.vehicles])
        self.scaler = StandardScaler()
        numeric_scaled = self.scaler.fit_transform(numeric)

        onehot = self._onehot_many(self.vehicles)

        X = np.hstack([numeric_scaled, onehot * 0.6])
        self.nn = NearestNeighbors(n_neighbors=len(self.vehicles), metric="euclidean")
        self.nn.fit(X)
        return self

    def refit(self):
        return self.fit()

    def _onehot_many(self, vehicles):
        rows = []
        for v in vehicles:
            row = []
            for c in CATEGORICAL:
                vals = self.categorical_values[c]
                cur = str(getattr(v, c))
                row.extend(1.0 if cur == x else 0.0 for x in vals)
            rows.append(row)
        return np.array(rows)

    def _onehot_user(self, prefs):
        pref_map = {"vehicle_type": prefs.get("vehicle_type"),
                    "fuel_type": prefs.get("fuel_type"),
                    "transmission": prefs.get("transmission"),
                    "usage_type": prefs.get("primary_usage")}
        out = []
        for c in CATEGORICAL:
            vals = self.categorical_values[c]
            val = pref_map[c]
            if val in (None, "", "Any", "any", "Both", "both", "Car"):
                out.extend(1.0 / len(vals) for _ in vals)
            else:
                out.extend(1.0 if x.lower() == str(val).lower() else 0.0 for x in vals)
        return np.array(out)

    # ---------- user vector ----------
    def _user_vector(self, prefs):
        numeric = np.array([
            float(prefs.get("budget_max") or prefs.get("budget_min") or 500000),
            float(prefs.get("expected_mileage") or self._mean("mileage")),
            float(prefs.get("seating_capacity") or self._mode("seating_capacity")),
            float(prefs.get("max_speed_preference") or self._mean("max_speed")),
            self._mean("engine_capacity"),
            float(prefs.get("maintenance_budget") or self._mean("maintenance_cost")),
        ])
        num = self.scaler.transform(numeric.reshape(1, -1))[0]
        return np.concatenate([num, self._onehot_user(prefs) * 0.6])

    def _mean(self, col):
        return float(np.mean([float(getattr(v, col)) for v in self.vehicles]))

    def _mode(self, col):
        vals = [float(getattr(v, col)) for v in self.vehicles]
        return float(max(set(vals), key=vals.count))

    # ---------- business rule scores ----------
    @staticmethod
    def _s_budget(price, bmin, bmax):
        if bmax and price <= bmax and (not bmin or price >= bmin):
            mid = bmin + (bmax - bmin) / 2
            return 1.0 - min(1.0, abs(price - mid) / max(1.0, bmax - bmin))
        if bmax and price <= bmax * 1.10:
            return 0.4
        return 0.0

    @staticmethod
    def _s_mileage(v, expected):
        if not expected:
            return 0.7
        return min(1.0, v / float(expected))

    @staticmethod
    def _s_usage(v, pref):
        if pref in (None, "", "Both"):
            return 0.8
        if v == "Both":
            return 1.0
        return 1.0 if v.lower() == str(pref).lower() else 0.3

    @staticmethod
    def _s_perf(v, pref):
        if not pref:
            return 0.7
        return min(1.0, v / float(pref))

    @staticmethod
    def _s_maint(v, budget):
        if not budget:
            return 0.7
        return 1.0 if v <= float(budget) else max(0.0, 1 - (v - float(budget)) / float(budget))

    # ---------- main entry ----------
    def recommend(self, prefs, top_n=5):
        prefs = prefs or {}
        bmin = float(prefs.get("budget_min") or 0)
        bmax = float(prefs.get("budget_max") or 10**12)
        vtype = prefs.get("vehicle_type")
        vtype = None if vtype in (None, "", "Any", "Car") else vtype
        fuel = prefs.get("fuel_type")
        fuel = None if fuel in (None, "", "Any") else fuel
        if vtype == "EV":
            fuel, vtype = "Electric", None
        seating = int(prefs.get("seating_capacity") or 0)
        trans = prefs.get("transmission")
        trans = None if trans in (None, "", "Any") else trans
        brand = (prefs.get("brand_preference") or "").strip()
        brand_pref = brand and brand.lower() != "any"

        # ---- hard constraints ----
        cand = [v for v in self.vehicles if bmin * 0.95 <= v.price <= bmax * 1.05]
        if not cand:
            cand = [v for v in self.vehicles if v.price <= bmax * 1.10]
        if not cand:
            # Nothing fits or nearly fits the budget: degrade gracefully to
            # the five most affordable vehicles instead of failing the request.
            cand = sorted(self.vehicles, key=lambda v: v.price)[:5]
            budget_relaxed = True
        else:
            budget_relaxed = False

        def keep(feat, want, current):
            if not want:
                return current
            f = [v for v in current if str(getattr(v, feat)).lower() == str(want).lower()]
            return f or current

        if fuel:
            cand = keep("fuel_type", fuel, cand)
        if vtype:
            cand = keep("vehicle_type", vtype, cand)
        if trans:
            cand = keep("transmission", trans, cand)
        if seating > 1:
            f = [v for v in cand if v.seating_capacity >= seating]
            cand = f or cand
        if brand_pref:
            f = [v for v in cand if brand.lower() in v.brand.lower()]
            cand = f or cand

        # ---- KNN distances: user vector vs all vehicles ----
        u = self._user_vector(prefs)
        dists, idxs = self.nn.kneighbors(u.reshape(1, -1))
        dist_map = {self.vehicles[int(i)].id: float(d)
                    for d, i in zip(dists[0], idxs[0])}

        results = []
        for v in cand:
            d = dist_map.get(v.id, 10.0)
            knn_sim = 1.0 / (1.0 + d)
            s_budget = self._s_budget(v.price, bmin, bmax)
            s_mileage = self._s_mileage(v.mileage, prefs.get("expected_mileage"))
            s_usage = self._s_usage(v.usage_type, prefs.get("primary_usage"))
            s_perf = self._s_perf(v.max_speed, prefs.get("max_speed_preference"))
            s_maint = self._s_maint(v.maintenance_cost, prefs.get("maintenance_budget"))
            s_brand = (1.0 if brand_pref and brand.lower() in v.brand.lower()
                       else (0.8 if not brand_pref else 0.3))
            final = (W["knn"] * knn_sim + W["budget"] * s_budget +
                    W["mileage"] * s_mileage + W["usage"] * s_usage +
                    W["brand"] * s_brand + W["performance"] * s_perf +
                    W["maintenance"] * s_maint)
            results.append({
                "id": v.id, "brand": v.brand, "model": v.model,
                "vehicle_type": v.vehicle_type, "price": float(v.price),
                "fuel_type": v.fuel_type, "mileage": float(v.mileage),
                "seating_capacity": int(v.seating_capacity),
                "max_speed": float(v.max_speed), "transmission": v.transmission,
                "engine_capacity": float(v.engine_capacity),
                "maintenance_cost": float(v.maintenance_cost),
                "usage_type": v.usage_type, "estimated": v.estimated,
                "advantages": v.advantages if isinstance(v.advantages, list)
                    else ((v.advantages or "").split("|") if v.advantages else []),
                "disadvantages": v.disadvantages if isinstance(v.disadvantages, list)
                    else ((v.disadvantages or "").split("|") if v.disadvantages else []),
                "_final": final, "_knn": knn_sim, "_dist": d,
            })

        # normalize scores to 55-99% match scale
        finals = [r["_final"] for r in results]
        lo, hi = min(finals), max(finals)
        for r in results:
            r["match_score"] = round(55 + ((r["_final"] - lo) / (hi - lo if hi > lo else 1)) * 44, 1)
            r["knn_similarity"] = round(r["_knn"], 3)
            r["knn_distance"] = round(r["_dist"], 3)
            r["reasons"] = self._reasons(r, prefs, bmin, bmax, budget_relaxed)
        results.sort(key=lambda r: r["match_score"], reverse=True)
        results = results[:top_n]
        for r in results:
            r.pop("_final"), r.pop("_knn"), r.pop("_dist")

        return {"results": results, "highlights": self._highlights(results),
                "budget_relaxed": budget_relaxed,
                "engine": "KNN (euclidean, scikit-learn) + weighted constraints"}

    # ---------- rule-based explanations (AI fallback) ----------
    def _reasons(self, r, prefs, bmin, bmax, budget_relaxed=False):
        reasons = []
        price = r["price"]
        if price <= bmax and price >= bmin:
            reasons.append(f"Fits your budget (₹{price:,.0f} is within your range)")
        elif price <= bmax * 1.05:
            reasons.append("Slightly stretches your budget but ranks high on your other criteria")
        elif budget_relaxed:
            reasons.append(
                f"Nothing in the dataset fits a ₹{bmax:,.0f} budget — this is one of the most "
                f"affordable options available (₹{price:,.0f})")
        exp = prefs.get("expected_mileage")
        if exp and r["mileage"] >= float(exp):
            unit = "km/charge" if r["fuel_type"] == "Electric" else "km/l"
            reasons.append(f"Meets your efficiency target ({r['mileage']:.0f} {unit})")
        if prefs.get("seating_capacity") and r["seating_capacity"] >= int(prefs["seating_capacity"]):
            reasons.append(f"Seats {r['seating_capacity']} people as you need")
        u = prefs.get("primary_usage")
        if u and u not in ("", "Both") and r["usage_type"].lower() == str(u).lower():
            reasons.append(f"Tuned for {str(u).lower()} usage")
        if u == "Both" and r["usage_type"] == "Both":
            reasons.append("Balanced for both city and highway use")
        if prefs.get("brand_preference") and prefs["brand_preference"].lower() in r["brand"].lower():
            reasons.append(f"From your preferred brand ({r['brand']})")
        if prefs.get("max_speed_preference") and r["max_speed"] >= float(prefs["max_speed_preference"]):
            reasons.append(f"Reaches {r['max_speed']:.0f} km/h, matching your performance preference")
        if prefs.get("maintenance_budget") and r["maintenance_cost"] <= float(prefs["maintenance_budget"]):
            reasons.append("Maintenance cost is within your annual budget")
        if not reasons:
            reasons.append("Closest overall match to your preference profile in the dataset")
        return reasons[:5]

    def _highlights(self, results):
        if not results:
            return {}
        best = results[0]
        return {
            "best_overall": best,
            "best_budget": min(results, key=lambda v: v["price"]),
            "best_mileage": max(results, key=lambda v: v["mileage"]),
            "best_performance": max(results, key=lambda v: v["max_speed"]),
            "best_family": max(results, key=lambda v: (v["seating_capacity"], -v["maintenance_cost"])),
        }
