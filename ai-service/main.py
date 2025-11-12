#main.py
from fastapi import FastAPI
from pydantic import BaseModel
from transformers import pipeline

app = FastAPI(title="E-Mysore AI Complaint Intelligence v5")

print("🚀 Loading AI models... please wait")
context_model = pipeline("zero-shot-classification", model="MoritzLaurer/deberta-v3-large-zeroshot-v2.0")
emotion_model = pipeline("text-classification", model="j-hartmann/emotion-english-distilroberta-base")

CATEGORIES = [
    "Roads",
    "Water Supply",
    "Waste Management",
    "Electricity",
    "Streetlights",
    "Drainage",
    "Public Safety",
    "Sewage",
    "Garbage",
    "Others"
]
URGENCY_LABELS = ["Immediate", "Short-term", "Standard"]

class ComplaintInput(BaseModel):
    text: str

@app.post("/predict")
def predict_complaint(input: ComplaintInput):
    text = input.text.strip()
    if not text:
        return {"error": "Text is empty"}

    # --- Category prediction ---
    cat_result = context_model(text, candidate_labels=CATEGORIES)
    category = cat_result["labels"][0]
    cat_conf = float(cat_result["scores"][0])

    # --- Urgency prediction ---
    urg_result = context_model(text, candidate_labels=URGENCY_LABELS)
    urgency = urg_result["labels"][0]
    urg_conf = float(urg_result["scores"][0])

    # --- Emotion prediction ---
    emo_result = emotion_model(text)[0]
    sentiment = emo_result["label"].lower()
    emo_conf = float(emo_result["score"])

    text_lower = text.lower()

    # --- Keyword-based urgency correction ---
    if any(word in text_lower for word in ["fire", "accident", "injury", "flood", "leakage", "collapse", "electrocution"]):
        urgency = "Immediate"
        urg_conf = max(urg_conf, 0.95)
    elif any(word in text_lower for word in ["garbage", "smell", "dirty", "overflow", "stagnant", "pothole"]):
        urgency = "Short-term"
        urg_conf = max(urg_conf, 0.8)

    # --- Category-based urgency adjustment ---
    if category.lower() in ["electricity", "public safety"]:
        urgency = "Immediate"
    elif category.lower() in ["waste management", "drainage", "water supply", "sewage"]:
        urgency = "Short-term"

    # --- Emotion-sensitive deadline logic ---
    if sentiment in ["anger", "fear"]:
        suggested_days = 1
    elif sentiment in ["disgust", "sadness"]:
        suggested_days = 2
    else:
        deadline_map = {"Immediate": 1, "Short-term": 3, "Standard": 7}
        suggested_days = deadline_map.get(urgency, 7)

    # --- Priority scoring logic ---
    urgency_map_num = {"Immediate": 1.0, "Short-term": 0.7, "Standard": 0.4}
    emotion_map_num = {
        "anger": 1.0, "fear": 1.0, "disgust": 0.8, "sadness": 0.8,
        "neutral": 0.5, "joy": 0.3
    }

    urgency_factor = urgency_map_num.get(urgency, 0.5)
    emotion_factor = emotion_map_num.get(sentiment, 0.5)
    priority_score = round((0.5 * urgency_factor) + (0.3 * emotion_factor) + (0.2 * urg_conf), 3)

    # --- Escalation logic ---
    should_escalate = False
    if sentiment in ["anger", "fear"] or priority_score > 0.85:
        should_escalate = True

    # --- Emotion-based auto response ---
    auto_responses = {
        "anger": "We understand your frustration and have prioritized your issue for immediate review.",
        "fear": "Your concern has been noted and forwarded urgently for safety action.",
        "disgust": "We’re sorry you’re facing this issue. Our team will address it soon.",
        "sadness": "We understand your concern. The matter is being reviewed by our support staff.",
        "neutral": "Thank you for reporting. Your complaint has been recorded.",
        "joy": "Glad to see your positive feedback. We’ll continue improving!"
    }
    auto_response = auto_responses.get(sentiment, "Your complaint has been recorded.")

    # --- Final response ---
    return {
        "predicted_category": category,
        "category_confidence": cat_conf,
        "urgency": urgency,
        "urgency_confidence": urg_conf,
        "sentiment": sentiment,
        "emotion_confidence": emo_conf,
        "suggested_deadline_days": suggested_days,
        "priority_score": priority_score,
        "should_escalate": should_escalate,
        "auto_response": auto_response
    }
