
import os
import traceback
from flask import Flask, request
from flask_cors import CORS

from app.models import db, User  # noqa: F401

# Origins allowed to call the API. Override with the CORS_ORIGINS env var
# (comma-separated) on Render if the frontend URL changes.
DEFAULT_ORIGINS = [
    "https://autogenius-ai.vercel.app",
    "https://autogenius-ai.vercel.app/",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
]


def _allowed_origins():
    env = os.environ.get("CORS_ORIGINS")
    if env:
        return [o.strip() for o in env.split(",") if o.strip()]
    return DEFAULT_ORIGINS


def create_app():
    app = Flask(__name__)

    # Application configuration
    app.config.from_object("config.Config")

    # CORS configuration
    CORS(app, resources={r"/api/*": {"origins": _allowed_origins()}}, supports_credentials=False)

    # Database initialization
    db.init_app(app)

    # Health check route
    @app.route("/", methods=["GET"])
    def home():
        return {
            "status": "success",
            "message": "AutoGenius AI Backend is Running!",
            "application": "AutoGenius AI",
            "version": "1.0"
        }, 200

    # Import blueprints
    from app.routes.auth import auth_bp
    from app.routes.vehicles import vehicles_bp
    from app.routes.recommendations import rec_bp
    from app.routes.compare import compare_bp
    from app.routes.favorites import fav_bp
    from app.routes.dashboard import dash_bp

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(vehicles_bp, url_prefix="/api/vehicles")
    app.register_blueprint(rec_bp, url_prefix="/api/recommendations")
    app.register_blueprint(compare_bp, url_prefix="/api/compare")
    app.register_blueprint(fav_bp, url_prefix="/api/favorites")
    app.register_blueprint(dash_bp, url_prefix="/api/dashboard")

    # Initialize database and ML engine
    with app.app_context():
        from app.services.seed import seed_database
        db.create_all()
        seed_database()

        from app.ml.engine import RecommendationEngine
        app.engine = RecommendationEngine()
        app.engine.fit()

    # Error handlers
    @app.errorhandler(404)
    def not_found(e):
        app.logger.warning("404 %s %s (referrer: %s)",
                           request.method, request.path, request.referrer)
        return {"success": False, "message": "Resource not found"}, 404

    @app.errorhandler(500)
    def server_error(e):
        app.logger.error("unhandled server error on %s %s:\n%s",
                         request.method, request.path,
                         traceback.format_exc())
        return {"success": False, "message": "Internal server error"}, 500

    return app
