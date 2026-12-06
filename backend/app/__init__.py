import os
from flask import Flask
from flask_cors import CORS

from app.models import db, User  # noqa: F401


def create_app():
    app = Flask(__name__)
    app.config.from_object("config.Config")

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    db.init_app(app)

    from app.routes.auth import auth_bp
    from app.routes.vehicles import vehicles_bp
    from app.routes.recommendations import rec_bp
    from app.routes.compare import compare_bp
    from app.routes.favorites import fav_bp
    from app.routes.dashboard import dash_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(vehicles_bp, url_prefix="/api/vehicles")
    app.register_blueprint(rec_bp, url_prefix="/api/recommendations")
    app.register_blueprint(compare_bp, url_prefix="/api/compare")
    app.register_blueprint(fav_bp, url_prefix="/api/favorites")
    app.register_blueprint(dash_bp, url_prefix="/api/dashboard")

    with app.app_context():
        from app.services.seed import seed_database
        db.create_all()
        seed_database()
        from app.ml.engine import RecommendationEngine
        app.engine = RecommendationEngine()
        app.engine.fit()

    @app.errorhandler(404)
    def not_found(e):
        return {"success": False, "message": "Resource not found"}, 404

    @app.errorhandler(500)
    def server_error(e):
        return {"success": False, "message": "Internal server error"}, 500

    return app
