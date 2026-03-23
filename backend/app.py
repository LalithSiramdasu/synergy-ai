from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from routes.batch import batch_bp
from routes.explain import explain_bp
from routes.predict import predict_bp
from utils.helpers import error_response, log_error, success_response


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    @app.get("/")
    def health_check():
        return jsonify(success_response({"service": "backend"}, message="backend running"))

    @app.errorhandler(Exception)
    def handle_exception(error):
        log_error(f"Unhandled application error: {error}")
        return jsonify(error_response(str(error), code=500)), 500

    app.register_blueprint(predict_bp)
    app.register_blueprint(batch_bp)
    app.register_blueprint(explain_bp)

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
