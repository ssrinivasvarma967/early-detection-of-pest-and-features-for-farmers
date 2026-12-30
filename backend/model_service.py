import os
import numpy as np
import tensorflow as tf
from PIL import Image


# --------------------------------------------------
# Load trained model
# --------------------------------------------------

MODEL_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "model",
    "AgriRakshak_Final.keras"
)

print("Loading AgriRakshak model...")
print("Model path:", MODEL_PATH)

model = tf.keras.models.load_model(MODEL_PATH)

print("Model loaded successfully!")


# --------------------------------------------------
# Disease classes
# --------------------------------------------------

CLASS_NAMES = [
    "Early Blight",
    "Late Blight",
    "Leaf Mold",
    "Septoria Leaf Spot",
    "Healthy"
]


# --------------------------------------------------
# Prediction function
# --------------------------------------------------

def predict_disease(image_path):

    # Open image
    image = Image.open(image_path).convert("RGB")

    # Resize to model input size
    image = image.resize((224, 224))

    # Convert image to numpy array
    image_array = np.array(image)

    # Normalize pixel values
    image_array = image_array / 255.0

    # Add batch dimension
    image_array = np.expand_dims(image_array, axis=0)

    # Make prediction
    predictions = model.predict(image_array, verbose=0)

    # Find highest probability
    predicted_index = np.argmax(predictions[0])

    confidence = float(predictions[0][predicted_index]) * 100

    disease = CLASS_NAMES[predicted_index]

    return disease, confidence