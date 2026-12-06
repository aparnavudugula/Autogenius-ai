"""Fuzz the deployed recommendation endpoint with every realistic
combination the frontend wizard can produce."""
import itertools
import requests

BASE = "https://autogenius-ai.onrender.com/api"
EMAIL = "smoketest.autogenius@example.com"
PASSWORD = "test123456"

TYPES = ["Any", "Car", "SUV", "Sedan", "Hatchback", "Bike", "Scooter", "EV"]
FUELS = ["Any", "Petrol", "Diesel", "Electric", "Hybrid", "CNG"]
TRANS = ["Any", "Manual", "Automatic"]
USAGE = ["City", "Highway", "Both"]
BRANDS = ["Any", "Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Toyota",
          "Honda", "Kia", "Renault", "Volkswagen", "Skoda", "MG", "Ather",
          "Ola Electric", "TVS", "Hero", "Bajaj", "Yamaha", "Royal Enfield", "KTM"]
BUDGETS = [(0, 400000), (0, 800000), (400000, 900000), (0, 1500000),
           (0, 3500000), (50000, 200000), (0, 5000000), (2000000, 5000000)]

r = requests.post(f"{BASE}/auth/login", json={"email": EMAIL, "password": PASSWORD})
token = r.json()["token"]
H = {"Authorization": f"Bearer {token}"}

failures = []
count = 0

def call(payload, headers, tag):
    global count
    count += 1
    try:
        resp = requests.post(f"{BASE}/recommendations", json=payload,
                             headers=headers, timeout=90)
        if resp.status_code != 200:
            failures.append((tag, payload, resp.status_code, resp.text[:300]))
    except requests.RequestException as e:
        failures.append((tag, payload, "EXC", str(e)[:300]))

# 1) all type x fuel combos with default budget (authenticated -> also exercises history save)
for t, f in itertools.product(TYPES, FUELS):
    call({"budget_min": 400000, "budget_max": 900000, "vehicle_type": t,
          "fuel_type": f, "seating_capacity": 5, "expected_mileage": 18,
          "max_speed_preference": 160, "transmission": "Any",
          "brand_preference": "Any", "primary_usage": "Both",
          "maintenance_budget": 15000}, H, f"type={t},fuel={f}")

# 2) transmission x usage
for tr, u in itertools.product(TRANS, USAGE):
    call({"budget_min": 0, "budget_max": 3500000, "vehicle_type": "Any",
          "fuel_type": "Any", "seating_capacity": 2, "expected_mileage": 50,
          "max_speed_preference": 120, "transmission": tr,
          "brand_preference": "Any", "primary_usage": u,
          "maintenance_budget": 10000}, H, f"trans={tr},usage={u}")

# 3) every brand preference
for b in BRANDS:
    call({"budget_min": 0, "budget_max": 5000000, "vehicle_type": "Any",
          "fuel_type": "Any", "seating_capacity": 5, "expected_mileage": 20,
          "max_speed_preference": 150, "transmission": "Any",
          "brand_preference": b, "primary_usage": "Both",
          "maintenance_budget": 20000}, H, f"brand={b}")

# 4) budget presets (anonymous)
for bmin, bmax in BUDGETS:
    call({"budget_min": bmin, "budget_max": bmax, "vehicle_type": "Any",
          "fuel_type": "Any", "seating_capacity": 5, "expected_mileage": 18,
          "max_speed_preference": 160, "transmission": "Any",
          "brand_preference": "Any", "primary_usage": "Both",
          "maintenance_budget": 15000}, {}, f"budget={bmin}-{bmax}")

# 5) extreme slider values
call({"budget_min": 0, "budget_max": 50000, "vehicle_type": "Scooter",
      "fuel_type": "Petrol", "seating_capacity": 1, "expected_mileage": 450,
      "max_speed_preference": 250, "transmission": "Any",
      "brand_preference": "Any", "primary_usage": "City",
      "maintenance_budget": 50000}, H, "extreme-low")
call({"budget_min": 0, "budget_max": 5000000, "vehicle_type": "EV",
      "fuel_type": "Any", "seating_capacity": 8, "expected_mileage": 10,
      "max_speed_preference": 60, "transmission": "Any",
      "brand_preference": "KTM", "primary_usage": "Highway",
      "maintenance_budget": 2000}, H, "extreme-mixed")

print(f"requests sent: {count}")
if failures:
    print(f"FAILURES: {len(failures)}")
    for tag, payload, code, body in failures:
        print(f"  [{code}] {tag}")
        print(f"      payload: {payload}")
        print(f"      body: {body}")
else:
    print("all combinations returned 200")
