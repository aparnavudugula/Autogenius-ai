# AutoGenius AI — Smart Decisions. Better Drives.

An AI-powered vehicle recommendation platform. Users describe their budget,
category, fuel, seating, mileage, usage and performance preferences, and a
genuine **K-Nearest Neighbors (scikit-learn)** engine returns the top 5 best
matches with match scores, reasons, pros/cons and best-in-category picks.

## Features

- Multi-step preference wizard (budget sliders, dropdowns, radio groups, validation)
- KNN recommendation engine (StandardScaler + one-hot encoding + Euclidean NearestNeighbors)
- Weighted business-constraint scoring (budget, mileage, usage, brand, performance, maintenance)
- Top-5 ranked results with match %, KNN distance, reasons, advantages, disadvantages
- Best Overall / Best Budget / Best Mileage / Best Performance / Best Family highlights
- Optional OpenAI explanation with a rule-based fallback (no API key needed)
- Vehicle comparison dashboard (up to 3 vehicles, Recharts bar charts, best-per-metric crowns)
- Authentication (JWT, hashed passwords, role-based admin access)
- User dashboard, profile, favourites, recommendation history
- Admin panel: add / edit / delete vehicles (engine automatically retrains), dataset charts, user stats
- Premium dark navy UI: Tailwind CSS, glassmorphism, Framer Motion animations, Lucide icons, toasts, empty states
- Real vehicle photography: every vehicle card, details page, comparison header, category card and brand card uses a verified photo of that exact vehicle (Wikimedia Commons, freely licensed), with lazy loading, hover zoom, gradient overlays and an inline-SVG fallback that can never 404

## Technology Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide, Axios |
| Backend | Python / Flask, Flask-CORS, Flask-SQLAlchemy (SQLite) |
| ML | scikit-learn (NearestNeighbors, StandardScaler), NumPy |
| Auth | PyJWT, Werkzeug password hashing |
| AI (optional) | OpenAI Chat Completions, rule-based fallback |

## Architecture

```
frontend/  React SPA (Vite dev server proxies /api → Flask)
backend/
  app/
    __init__.py        app factory, DB init, seeding, engine warm-up
    models.py          User, Vehicle, Recommendation, Favorite (SQLAlchemy)
    routes/            auth, vehicles, recommendations, compare, favorites, dashboard
    services/seed.py   CSV → SQLite seeding
    ml/engine.py       KNN recommendation engine
    utils.py           JWT decorators, validation
  dataset/vehicles.csv 51-vehicle Indian market sample dataset
  config.py, run.py, requirements.txt
```

## ML Algorithm Explanation

1. **Vectorisation** — each vehicle becomes a feature vector:
   numeric (price, mileage, seating, max speed, engine/battery, maintenance)
   scaled with `StandardScaler`, plus one-hot encodings of vehicle type, fuel,
   transmission and usage type (down-weighted ×0.6 so numeric dimensions
   dominate the distance).
2. **Training** — `sklearn.neighbors.NearestNeighbors(metric="euclidean")`
   is fitted over the full dataset at startup and re-fitted after any admin edit.
3. **Query** — the user's preferences are projected into the same vector
   space (neutral uniform weights for "Any" answers).
4. **Hard constraints** — budget, fuel, category, seating, transmission and
   brand filters are applied before ranking; empty result sets relax the
   least important filter rather than returning nothing.
5. **Scoring** — `final = 0.45·knn_similarity + 0.55·weighted_business_score`
   where the business score covers budget utilisation, mileage target,
   usage match, brand preference, performance and maintenance budget.
   Final scores are normalised to a 55–99 % match scale. The process is fully
   deterministic: no randomness anywhere.

## Dataset Description

`backend/dataset/vehicles.csv` contains 53 vehicles across 21 Indian brands
(Maruti Suzuki, Hyundai, Tata, Mahindra, Toyota, Honda, Kia, Renault,
Volkswagen, Skoda, MG, Ather, Ola Electric, TVS, Hero, Bajaj, Yamaha,
Royal Enfield, KTM) and 6 categories (Hatchback, Sedan, SUV, Bike, Scooter,
EV). **Every record is flagged `estimated=Y`** — figures are realistic sample
values for demonstration, not verified specifications. For EVs `mileage` means
km/charge and `engine_capacity` means battery kWh. To update the dataset,
edit the CSV, delete `backend/autogenius.db`, and restart (it reseeds).

## Installation

```bash
# Backend
cd backend
python -m pip install -r requirements.txt
python run.py            # http://localhost:5000  (seeds DB on first run)

# Frontend (new terminal)
cd frontend
npm install
npm run dev              # http://localhost:5173  (proxies /api to Flask)
```

Environment variables (optional): `SECRET_KEY`, `JWT_SECRET`,
`OPENAI_API_KEY` (enables AI-generated explanations; without it the
rule-based fallback is used).

Seeded admin account: **admin@autogenius.ai / admin123** (change it).

## API Documentation

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | – | Create account |
| POST | /api/auth/login | – | Login, returns JWT |
| GET | /api/auth/profile | user | Current user |
| GET | /api/vehicles | – | List / filter vehicles (type, fuel, brand, price, q, sort) |
| GET | /api/vehicles/:id | – | Vehicle details |
| POST | /api/vehicles | admin | Add vehicle |
| PUT | /api/vehicles/:id | admin | Update vehicle |
| DELETE | /api/vehicles/:id | admin | Delete vehicle |
| POST | /api/recommendations | optional | Run KNN engine (saves history if logged in) |
| GET | /api/recommendations/history | user | Recommendation history |
| POST | /api/compare | – | Compare 2–3 vehicles, best per metric |
| POST | /api/favorites | user | Save vehicle |
| GET | /api/favorites | user | List favourites |
| DELETE | /api/favorites/:id | user | Remove favourite |
| GET | /api/dashboard/stats | user | Stats (user or admin scope) |

Example recommendation request:

```json
POST /api/recommendations
{ "budget_min": 500000, "budget_max": 1000000, "vehicle_type": "SUV",
  "fuel_type": "Any", "seating_capacity": 5, "expected_mileage": 18,
  "transmission": "Any", "brand_preference": "Any",
  "primary_usage": "Both", "max_speed_preference": 160,
  "maintenance_budget": 15000 }
```

## Testing performed

- Registration, login, profile, logout (JWT round-trip)
- Vehicle listing and all filters
- KNN recommendations across SUV / bike / EV / budget scenarios, verifying
  budget constraints are enforced and ranking is deterministic
- Comparison endpoint best-per-metric output
- Favourites add/list/remove
- Admin CRUD (add, update, delete) with engine re-fit, and 403 for non-admins
- Frontend production build (`npm run build`) and live integration through
  the Vite dev proxy

## Screenshots

_(Run the app and add screenshots here for your report.)_

## Future Enhancements

- Real verified specifications API integration
- Collaborative filtering from user interaction data
- EMI / total-cost-of-ownership calculator
- Image gallery per vehicle
- Deployment (Docker, cloud hosting)
