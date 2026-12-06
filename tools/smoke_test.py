"""Smoke test for the deployed AutoGenius AI backend.

Runs against https://autogenius-ai.onrender.com and exercises the exact
endpoints the frontend uses: register, login, profile, recommendations,
compare, favorites (add/list/delete), dashboard stats, and a CORS preflight.
"""
import requests

BASE = "https://autogenius-ai.onrender.com/api"
ORIGIN = "https://autogenius-ai.vercel.app"
EMAIL = "smoketest.autogenius@example.com"
PASSWORD = "test123456"

ok = lambda label, cond: print(("PASS" if cond else "FAIL"), "-", label)

# 1. Preflight CORS (vercel origin)
r = requests.options(f"{BASE}/vehicles", headers={
    "Origin": ORIGIN, "Access-Control-Request-Method": "GET",
    "Access-Control-Request-Headers": "authorization,content-type"})
allow = r.headers.get("Access-Control-Allow-Origin", "")
ok("CORS preflight allows vercel origin", allow in ("*", ORIGIN))

# 2. Register
r = requests.post(f"{BASE}/auth/register", json={
    "name": "Smoke Test", "email": EMAIL, "password": PASSWORD})
if r.status_code == 409:  # already exists from a previous run
    r2 = requests.post(f"{BASE}/auth/login", json={"email": EMAIL, "password": PASSWORD})
    ok("login (existing account)", r2.status_code == 200 and r2.json().get("token"))
    token = r2.json()["token"]
else:
    ok("register", r.status_code == 201 and r.json().get("token"))
    token = r.json().get("token", "")

H = {"Authorization": f"Bearer {token}"}

# 3. Login
r = requests.post(f"{BASE}/auth/login", json={"email": EMAIL, "password": PASSWORD})
ok("login", r.status_code == 200 and r.json().get("user", {}).get("email") == EMAIL)
ok("CORS header on real request",
   r.headers.get("Access-Control-Allow-Origin", "") in ("*", ORIGIN))

# 4. Profile
r = requests.get(f"{BASE}/auth/profile", headers=H)
ok("auth/profile", r.status_code == 200 and r.json()["user"]["email"] == EMAIL)

# 5. Vehicles list
r = requests.get(f"{BASE}/vehicles")
ok("vehicles list", r.status_code == 200 and r.json()["count"] > 0)

# 6. Vehicle detail
r = requests.get(f"{BASE}/vehicles/16")
ok("vehicle detail", r.status_code == 200 and r.json()["vehicle"]["id"] == 16)

# 7. Recommendation
r = requests.post(f"{BASE}/recommendations", headers=H, json={
    "budget_min": 500000, "budget_max": 1500000, "vehicle_type": "Any",
    "fuel_type": "Any", "seating_capacity": 5, "expected_mileage": 18,
    "max_speed_preference": 160, "transmission": "Any",
    "brand_preference": "Any", "primary_usage": "Both",
    "maintenance_budget": 15000})
data = r.json()
ok("recommendation", r.status_code == 200 and len(data.get("results", [])) == 5)

# 7b. Low budget degrades gracefully instead of erroring
r = requests.post(f"{BASE}/recommendations", headers=H, json={
    "budget_min": 0, "budget_max": 50000, "vehicle_type": "Any",
    "fuel_type": "Any", "seating_capacity": 1, "expected_mileage": 60,
    "max_speed_preference": 100, "transmission": "Any",
    "brand_preference": "Any", "primary_usage": "City",
    "maintenance_budget": 5000})
d = r.json()
ok("low-budget recommendation degrades to cheapest",
   r.status_code == 200 and d.get("budget_relaxed") is True
   and len(d.get("results", [])) == 5)

# 8. Recommendation history
r = requests.get(f"{BASE}/recommendations/history", headers=H)
ok("recommendation history", r.status_code == 200 and len(r.json().get("history", [])) >= 1)

# 9. Compare
r = requests.post(f"{BASE}/compare", json={"vehicle_ids": [16, 12, 35]})
d = r.json()
ok("compare", r.status_code == 200 and d.get("best_overall") in (16, 12, 35))

# 10. Favorites add / list / delete
r = requests.post(f"{BASE}/favorites", json={"vehicle_id": 16}, headers=H)
ok("favorites add", r.status_code in (200, 201))
r = requests.get(f"{BASE}/favorites", headers=H)
favs = r.json().get("favorites", [])
ok("favorites list", r.status_code == 200 and len(favs) >= 1)
if favs:
    fid = favs[0]["id"]
    r = requests.delete(f"{BASE}/favorites/{fid}", headers=H)
    ok("favorites delete", r.status_code == 200)
    r = requests.get(f"{BASE}/favorites", headers=H)
    ok("favorites empty after delete", len(r.json().get("favorites", [])) == 0)

# 11. Dashboard stats
r = requests.get(f"{BASE}/dashboard/stats", headers=H)
ok("dashboard stats", r.status_code == 200 and "total_vehicles" in r.json().get("stats", {}))

# 12. Unauthorized request is rejected
r = requests.get(f"{BASE}/dashboard/stats")
ok("unauthenticated request returns 401", r.status_code == 401)
