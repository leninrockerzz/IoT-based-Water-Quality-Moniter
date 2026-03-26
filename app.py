import os
import random
import time
import requests
from flask import Flask, render_template, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

THINGSPEAK_CHANNEL_ID = 'your_channel_id_here'  # e.g., '1234567'
THINGSPEAK_READ_API_KEY = 'your_read_api_key_here'  # e.g., 'ABCDEFG12345'

# Adjust these mapping fields based on your ThingSpeak setup
PH_FIELD = 'field1'
TURBIDITY_FIELD = 'field2'

def evaluate_quality(ph, turbidity):
    is_safe = True
    status = "SAFE"
    suggestion = "No purification required"

    if ph < 6.5 or ph > 8.5:
        is_safe = False
        status = "UNSAFE"
        suggestion = "Use pH balancing filtration"

    if turbidity > 5:
        if not is_safe:
            suggestion += " & Use sand filter / activated carbon"
        else:
            is_safe = False
            status = "UNSAFE"
            suggestion = "Use sand filter / activated carbon"

    return {
        "isSafe": is_safe,
        "status": status,
        "suggestion": suggestion
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/data')
def get_data():
    ph_value = None
    turbidity_value = None
    
    # Try fetching from ThingSpeak if configured
    if THINGSPEAK_CHANNEL_ID:
        url = f"https://api.thingspeak.com/channels/{THINGSPEAK_CHANNEL_ID}/feeds.json?api_key={THINGSPEAK_READ_API_KEY}&results=1"
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                data = response.json()
                feeds = data.get('feeds', [])
                if feeds:
                    latest = feeds[0]
                    # Attempt to parse fields
                    if latest.get(PH_FIELD):
                        ph_value = float(latest.get(PH_FIELD))
                    if latest.get(TURBIDITY_FIELD):
                        turbidity_value = float(latest.get(TURBIDITY_FIELD))
        except Exception as e:
            print(f"Error fetching from ThingSpeak: {e}")
            
    # Fallback to random simulation if fetch failed or not configured (remove this when you have your sensor connected)

    if ph_value is None:
        ph_value = round(random.uniform(5.5, 9.5), 10)
    if turbidity_value is None:
        turbidity_value = round(random.uniform(1.0, 8.0), 10)
        

    # Add this line to see the values in your terminal
    print(f"PH: {ph_value}, Turbidity: {turbidity_value}")
    
    evaluation = evaluate_quality(ph_value, turbidity_value)

    return jsonify({
        'ph': ph_value,
        'turbidity': turbidity_value,
        'timestamp': time.strftime('%m/%d/%Y %I:%M:%S %p'),
        'evaluation': evaluation
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
