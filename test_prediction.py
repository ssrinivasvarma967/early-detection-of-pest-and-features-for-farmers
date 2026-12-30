from model_service import predict_disease

image_path = "../test_images/tomato.jpg"

disease, confidence = predict_disease(image_path)

print()
print("==============================")
print("     AGRIRAKSHAK RESULT")
print("==============================")
print("Disease:", disease)
print("Confidence:", round(confidence, 2), "%")
print("==============================")