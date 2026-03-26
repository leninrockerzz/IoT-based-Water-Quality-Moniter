# AquaSense Water Quality Monitor

AquaSense is a Flask-based web application designed to monitor live water quality metrics. It fetches real-time `pH` and `Turbidity` data from ThingSpeak (or simulates data if sensors are unavailable). It provides real-time system status indicators and suggests purification methods based on the water quality.

## Prerequisites
- Python 3.7 or higher
- Git (optional, if cloning from a repository)

## Setup Instructions

Follow these steps to set up the project on your local machine:

### 1. Open Terminal or Command Prompt
Navigate to the project folder where `app.py` is located. For example:
```bash
cd "C:\Users\lenin\OneDrive\Desktop\Water quality monitor"
```

### 2. Create a Virtual Environment
A virtual environment isolates this project's dependencies from other projects on your computer. Run the following command:
```bash
python -m venv .venv
```
*This will create a new folder named `.venv` in your project directory containing a clean Python installation.*

### 3. Activate the Virtual Environment
Before installing dependencies or running the app, you must activate the virtual environment.

**On Windows:**
```bash
.venv\Scripts\activate
```

**On macOS and Linux:**
```bash
source .venv/bin/activate
```
*After activation, you should see `(.venv)` at the beginning of your terminal prompt.*

### 4. Install Dependencies
Install the required Python packages (like Flask, requests, and python-dotenv) listed in your `requirements.txt`:
```bash
pip install -r requirements.txt
```

### 5. Configure ThingSpeak Credentials
To view real-time data from your IoT sensors, the app needs your ThingSpeak credentials. 

Open `app.py` in your code editor and look for lines 12 and 13 at the top of the file:
```python
THINGSPEAK_CHANNEL_ID = 'your_channel_id_here'  # e.g., '1234567'
THINGSPEAK_READ_API_KEY = 'your_read_api_key_here'  # e.g., 'ABCDEFG12345'
```
Replace the placeholder text with your actual ThingSpeak values. Make sure the values remain inside the single quotes.
*(Note: If you leave these placeholders, the app will automatically generate random simulated data so you can test the UI).*

### 6. Run the Application
Start the Flask development server by running:
```bash
python app.py
```

### 7. View the Web Dashboard
Once the server is running, bring up your web browser and go to:
```
http://127.0.0.1:5000
```
You should now see the AquaSense web dashboard displaying real-time analytics!

---

## Troubleshooting
- **Command `python` not found:** Make sure you added Python to your system PATH during installation.
- **`(.venv)` does not show up in the terminal:** Double-check that you ran the correct activation command for your operating system. If you are using PowerShell on Windows, you may need to run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` to allow scripts to be run.
- **Port 5000 is already in use:** You can change the port manually by opening `app.py` and altering `app.run(debug=True, port=5000)` at the bottom of the script to a different port like `5001`.
