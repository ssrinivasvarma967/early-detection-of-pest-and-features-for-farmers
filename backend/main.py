from fastapi import FastAPI, File, UploadFile, Query
from backend.weather_service import get_weather
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os

from backend.model_service import predict_disease
from backend.advisory import get_advisory
app = FastAPI(title="AgriNethra API")

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploaded_images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "AgriNethra API is running"
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    file_path = os.path.join(
        UPLOAD_FOLDER,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # AI disease prediction
    disease, confidence = predict_disease(file_path)

    # Get management advisory
    advisory = get_advisory(disease)

    return {
        "disease": disease,
        "confidence": round(confidence, 2),
        "severity": advisory["severity"],
        "summary": advisory["summary"],
        "what_to_do": advisory["what_to_do"],
        "prevention": advisory["prevention"]
    }
@app.get("/weather")
def weather(
    latitude: float = Query(...),
    longitude: float = Query(...)
):

    try:

        weather_data = get_weather(
            latitude,
            longitude
        )

        return weather_data

    except Exception as e:

        return {
            "error": True,
            "message": str(e)
        }

@app.get("/predict-demo")
def predict_demo():

    demo_image = os.path.join(
        os.path.dirname(os.path.dirname(__file__)),
        "test_images",
        "tomato.jpg"
    )

    if not os.path.exists(demo_image):

        return {
            "error": True,
            "message": "Demo image not found"
        }

    disease, confidence = predict_disease(
        demo_image
    )

    # ------------------------------------------
    # Demo advisory
    # ------------------------------------------

    severity_map = {
        "Early Blight": "Moderate",
        "Late Blight": "High",
        "Leaf Mold": "Moderate",
        "Septoria Leaf Spot": "Moderate",
        "Healthy": "Low"
    }

    severity = severity_map.get(
        disease,
        "Unknown"
    )


    advisory_map = {

        "Early Blight": {
            "summary":
                "Early Blight can spread through infected leaves and favorable humid conditions.",

            "what_to_do": [
                "Remove severely affected leaves.",
                "Keep infected plant material away from healthy plants.",
                "Avoid unnecessary overhead irrigation.",
                "Monitor nearby plants for new symptoms."
            ],

            "prevention": [
                "Maintain good spacing between plants.",
                "Keep foliage dry when possible.",
                "Remove infected crop debris.",
                "Monitor the crop regularly."
            ]
        },


        "Late Blight": {
            "summary":
                "Late Blight can spread rapidly under cool, humid and wet conditions and may cause serious crop damage.",

            "what_to_do": [
                "Remove severely affected leaves and plant parts.",
                "Keep infected plant material away from healthy plants.",
                "Avoid overhead irrigation when possible.",
                "Improve airflow around plants.",
                "Monitor surrounding plants frequently for new symptoms."
            ],

            "prevention": [
                "Avoid prolonged leaf wetness.",
                "Maintain adequate spacing between plants.",
                "Remove infected crop debris.",
                "Monitor the crop more frequently during wet weather."
            ]
        },


        "Leaf Mold": {
            "summary":
                "Leaf Mold commonly develops under warm and humid conditions.",

            "what_to_do": [
                "Remove severely affected leaves.",
                "Improve airflow around plants.",
                "Avoid excessive humidity around foliage.",
                "Monitor the crop regularly."
            ],

            "prevention": [
                "Provide adequate plant spacing.",
                "Improve ventilation.",
                "Avoid prolonged leaf wetness.",
                "Remove infected plant debris."
            ]
        },


        "Septoria Leaf Spot": {
            "summary":
                "Septoria Leaf Spot can spread through infected plant material and wet conditions.",

            "what_to_do": [
                "Remove heavily affected leaves.",
                "Dispose of infected plant material safely.",
                "Avoid overhead irrigation.",
                "Monitor nearby plants."
            ],

            "prevention": [
                "Maintain good plant spacing.",
                "Keep foliage as dry as possible.",
                "Remove crop debris.",
                "Inspect plants regularly."
            ]
        },


        "Healthy": {
            "summary":
                "The detected tomato leaf appears healthy.",

            "what_to_do": [
                "Continue regular crop monitoring.",
                "Maintain proper irrigation.",
                "Monitor the plant for new symptoms."
            ],

            "prevention": [
                "Maintain good field hygiene.",
                "Provide adequate plant spacing.",
                "Monitor crop health regularly."
            ]
        }

    }


    advisory = advisory_map.get(
        disease,
        {
            "summary": "No advisory available.",
            "what_to_do": [],
            "prevention": []
        }
    )

    return {
        "disease": disease,
        "confidence": round(confidence, 2),
        "severity": severity,
        "summary": advisory["summary"],
        "what_to_do": advisory["what_to_do"],
        "prevention": advisory["prevention"]
    }
import os
from pydantic import BaseModel
from google import genai
from google.genai import types

# Initialize Gemini client (automatically reads GEMINI_API_KEY from Render env)
gemini_client = genai.Client()

class ChatRequest(BaseModel):
    message: str
    context: str = ""  # Optional: pass the latest detected pest or weather info

@app.post("/chat")
async def chat_with_bot(req: ChatRequest):
    system_prompt = (
        "You are AgriRakshak AI, a helpful farming and crop-pest assistant. "
        "Give practical, concise, easy-to-understand advice for farmers. "
        "Reply in the same language the user writes in."
    )
    user_prompt = req.message
    if req.context:
        user_prompt = f"Context from scan/weather: {req.context}\n\nFarmer's question: {req.message}"

    try:
        response = gemini_client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.4,
                max_output_tokens=400,
            ),
        )
        return {"reply": response.text}
    except Exception as e:
        return {"reply": f"Sorry, I couldn't process that right now. Error: {str(e)}"}