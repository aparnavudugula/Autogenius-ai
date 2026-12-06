import csv
import os
from flask import current_app
from app.models import db, User, Vehicle


def seed_database():
    # Admin seed user
    if not User.query.filter_by(email="admin@autogenius.ai").first():
        admin = User(name="Admin", email="admin@autogenius.ai", role="admin")
        admin.set_password("admin123")
        db.session.add(admin)
        db.session.commit()

    # Vehicles seeded from CSV (dataset rows flagged estimated=Y)
    path = current_app.config["DATASET_PATH"]
    if not os.path.exists(path):
        return
    if Vehicle.query.count() >= 50:
        return  # already seeded
    count = 0
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if Vehicle.query.filter_by(brand=row["brand"], model=row["model"]).first():
                continue
            db.session.add(Vehicle(
                brand=row["brand"], model=row["model"], vehicle_type=row["vehicle_type"],
                price=float(row["price"]), fuel_type=row["fuel_type"],
                mileage=float(row["mileage"]), seating_capacity=int(row["seating_capacity"]),
                max_speed=float(row["max_speed"]), transmission=row["transmission"],
                engine_capacity=float(row["engine_capacity"]),
                maintenance_cost=float(row["maintenance_cost"]),
                usage_type=row["usage_type"], estimated=row.get("estimated", "Y"),
                advantages=row.get("advantages", ""), disadvantages=row.get("disadvantages", ""),
            ))
            count += 1
    db.session.commit()
    current_app.logger.info(f"Seeded {count} vehicles from dataset")
