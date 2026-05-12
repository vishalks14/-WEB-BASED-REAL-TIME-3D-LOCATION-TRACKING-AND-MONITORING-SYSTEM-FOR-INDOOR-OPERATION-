# Live3DTracker (detailed prototype)

## Setup
1. Create and activate a virtualenv:
   python -m venv venv
   source venv/bin/activate   # mac/linux
   venv\Scripts\activate      # windows

2. Install:
   pip install -r requirements.txt

## Run backend
python app.py

Backend runs: http://127.0.0.1:5000

## Run simulator (in a separate terminal)
python simulator.py

## Open dashboard
Open browser to: http://127.0.0.1:5000

You will see:
- 3D viewer with markers and fading trails.
- Sidebar table with soldier details, last update time, and status (Active/Inactive).
