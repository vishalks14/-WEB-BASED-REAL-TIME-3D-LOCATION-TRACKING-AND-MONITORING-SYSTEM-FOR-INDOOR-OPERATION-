from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from sqlalchemy import create_engine, desc
from sqlalchemy.orm import sessionmaker
from models import Base, SoldierLocation
from datetime import datetime
import os

DB_FILE = "locations.db"
engine = create_engine(f"sqlite:///{DB_FILE}", connect_args={"check_same_thread": False})
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)

app = Flask(__name__)
CORS(app)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/update_location", methods=["POST"])
def update_location():
    """
    Expects JSON: { soldier_id, x, y, floor }
    Stores timestamp = UTC now
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No JSON body provided"}), 400
    for k in ("soldier_id", "x", "y", "floor"):
        if k not in data:
            return jsonify({"error": f"Missing {k}"}), 400

    session = Session()
    loc = SoldierLocation(
        soldier_id=str(data["soldier_id"]),
        x=float(data["x"]),
        y=float(data["y"]),
        floor=int(data["floor"]),
        timestamp=datetime.utcnow()
    )
    session.add(loc)
    session.commit()
    session.close()
    return jsonify({"status": "ok"})


@app.route("/api/locations", methods=["GET"])
def get_locations():
    """
    Returns a JSON list of current soldier states:
    [
      {
        soldier_id,
        latest: { x,y,floor,timestamp },
        path: [ {x,y,floor,timestamp}, ... ]  # last N points, newest first
      },
      ...
    ]
    """
    PATH_POINTS = 25  # number of history points to send per soldier
    session = Session()
    # Get all records ordered by soldier and timestamp desc
    rows = session.query(SoldierLocation).order_by(SoldierLocation.soldier_id, desc(SoldierLocation.timestamp)).all()
    result = {}
    for r in rows:
        sid = r.soldier_id
        if sid not in result:
            result[sid] = {"soldier_id": sid, "latest": None, "path": []}
        # append history until PATH_POINTS
        if len(result[sid]["path"]) < PATH_POINTS:
            result[sid]["path"].append({
                "x": r.x,
                "y": r.y,
                "floor": r.floor,
                "timestamp": r.timestamp.isoformat() + "Z"
            })
        # latest is the first encountered (because ordered desc)
        if result[sid]["latest"] is None:
            result[sid]["latest"] = {
                "x": r.x,
                "y": r.y,
                "floor": r.floor,
                "timestamp": r.timestamp.isoformat() + "Z"
            }

    session.close()
    # Convert dict to list
    out = list(result.values())
    return jsonify(out)


if __name__ == "__main__":
    if not os.path.exists(DB_FILE):
        Base.metadata.create_all(engine)
    app.run(host="0.0.0.0", port=5000, debug=True)
