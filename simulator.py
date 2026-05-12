import time
import random
import requests
import threading
from datetime import datetime

BACKEND = "http://127.0.0.1:5000/api/update_location"

class SoldierSimulator(threading.Thread):
    def __init__(self, soldier_id, path, interval=1.0):
        super().__init__()
        self.soldier_id = soldier_id
        self.path = path
        self.interval = interval
        self.running = True

    def run(self):
        idx = 0
        while self.running:
            x, y, floor = self.path[idx % len(self.path)]
            payload = {
                "soldier_id": self.soldier_id,
                "x": x + random.uniform(-0.15, 0.15),
                "y": y + random.uniform(-0.15, 0.15),
                "floor": int(floor)
            }
            try:
                requests.post(BACKEND, json=payload, timeout=2)
                print(f"[{datetime.utcnow().isoformat()}] Sent: {payload}")
            except Exception as e:
                print("POST error:", e)
            idx += 1
            time.sleep(self.interval)

    def stop(self):
        self.running = False

if __name__ == "__main__":
    paths = {
        "SOLDIER_A": [(1,1,0),(2,1,0),(3,1,1),(3,2,1),(3,3,2),(2,3,2),(1,3,1)],
        "SOLDIER_B": [(0,0,0),(0,1,-1),(1,1,-1),(2,1,0),(2,2,0),(2,3,1)],
        "SOLDIER_C": [(4,0,1),(4,1,1),(4,2,1),(4,3,2),(4,4,2),(3,4,1)]
    }

    sims = []
    for sid, p in paths.items():
        s = SoldierSimulator(sid, p, interval=1.2)
        s.start()
        sims.append(s)

    try:
        while True:
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("Stopping simulators...")
        for s in sims:
            s.stop()
        for s in sims:
            s.join()
