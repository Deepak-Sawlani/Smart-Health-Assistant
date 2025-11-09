from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
import base64
import os
import io
from PIL import Image

app = Flask(__name__)
CORS(app)

# =======================================================================
# CRITICAL: AI MODEL CONFIGURATION
# =======================================================================
VLM_API_KEY =   # <-- Make sure to insert your API key here

VLM_MODEL_NAME = 
VLM_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{VLM_MODEL_NAME}:generateContent?key={VLM_API_KEY}"



def fetch_ai_prediction(symptom_text, age=None, duration=None):    
    """
    Calls external VLM (Gemini) to get structured diagnosis based on text, age, duration, and image.
    """

    # 1. Define System Instruction
    system_prompt = (
        "You are a professional medical pre-triage assistant. "
        "Analyze the user's reported symptoms, age, duration of symptoms. "
        "Return a JSON object containing: disease (diagnosis), severity, medicine_recommendations, medical_advice, doctor_suggestion, prediction_accuracy. "
        "Do not include any text outside the JSON object."
    )

    # 2. Define User Query - now with age and duration
    user_query = (
        f"Patient age: {age}. "
        f"Duration of symptoms: {duration} days. "
        f"Reported Symptoms: '{symptom_text}'. "
        "Analyze all provided information and generate structured medical assessment and recommended actions."
    )

    # 3. Construct the API Payload with expanded responseSchema
    parts = [{"text": user_query}]


    payload = {
        "contents": [
            {
                "role": "user",
                "parts": parts
            }
        ],
        "systemInstruction": {
            "parts": [{"text": system_prompt}]
        },
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "disease": {"type": "STRING", "description": "Most probable medical diagnosis."},
                    "severity": {"type": "STRING", "description": "Severity/urgency level (Non-Urgent, Moderate, Urgent)."},
                    "medicine_recommendations": {"type": "STRING", "description": "Suggested medication or OTC drugs."},
                    "medical_advice": {"type": "STRING", "description": "General advice for self-care and next steps."},
                    "doctor_suggestion": {"type": "STRING", "description": "Advice about seeing a doctor or specialist."},
                    "prediction_accuracy": {"type": "STRING", "description": "Confidence score (e.g., '92%')."}
                },
                "propertyOrdering": [
                    "disease",
                    "severity",
                    "medicine_recommendations",
                    "medical_advice",
                    "doctor_suggestion",
                    "prediction_accuracy"
                ]
            }
        }
    }

    # 4. Exponential Backoff and API Call
    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = requests.post(
                VLM_API_URL,
                headers={'Content-Type': 'application/json'},
                data=json.dumps(payload)
            )
            response.raise_for_status()

            result = response.json()
            if not (result.get("candidates") and result["candidates"][0].get("content")):
                raise Exception("API response missing candidate content.")

            json_text = result["candidates"][0]["content"]["parts"][0]["text"]
            prediction_data = json.loads(json_text)
            return prediction_data

        except requests.exceptions.HTTPError as e:
            if response.status_code in [400, 403]:
                return {"error": f"API Error: Check VLM_API_KEY. Status: {response.status_code}. Details: {response.text}"}
            if attempt < max_retries - 1:
                import time
                time.sleep(2 ** attempt)
                continue
            return {"error": f"Failed to get AI prediction after {max_retries} attempts. HTTP Error: {e}"}

        except Exception as e:
            if attempt < max_retries - 1:
                import time
                time.sleep(2 ** attempt)
                continue
            return {"error": f"Failed to process AI response: {str(e)}"}

    return {"error": "Prediction process failed unexpectedly."}

# --- CORE API ROUTE ---
@app.route("/api/predict", methods=["POST"])
def predict():
    if VLM_API_KEY == "YOUR_API_KEY_HERE" or not VLM_API_KEY:
        return jsonify({"error": "VLM_API_KEY is not set. Please update app.py."}), 500

    try:
        # 1. Get data from FormData (including new 'duration' and 'age')
        symptom_text = request.form.get("symptoms", "")
        age = request.form.get("age", "")  # <-- NEW: get age value
        duration = request.form.get("duration", "")  # <-- NEW: get duration value

        if not symptom_text:
            return jsonify({"error": "Please enter your current symptoms."}), 400
        if not age:
            return jsonify({"error": "Please enter your age."}), 400
        if not duration:
            return jsonify({"error": "Please enter how many days you have had symptoms."}), 400

        image_b64 = None
        image_mime = None

 
        # 3. Call VLM for prediction (now with age and duration)
        prediction_result = fetch_ai_prediction(
            symptom_text,
            age=age,
            duration=duration
        )

        if "error" in prediction_result:
            return jsonify({"error": prediction_result["error"]}), 500

        return jsonify(prediction_result)

    except Exception as e:
        print(f"Server-side Error during prediction: {e}")
        return jsonify({"error": f"Internal Server Error: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
