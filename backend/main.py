
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import re

app = FastAPI(
    title="ScamShield Lanka API",
    description="Scam and phishing message analysis",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


def analyze_message(message: str):
    text = message.lower()
    indicators = []
    score = 0

    patterns = [
        (
            r"urgent|immediately|within 24 hours|act now|"
            r"account.*blocked|account.*suspend",
            "Urgency or account-threat language",
            25,
        ),
        (
            r"password|otp|one.time.password|pin number|"
            r"verify.*account|login details",
            "Requests for sensitive account information",
            35,
        ),
        (
            r"won.*prize|claim.*reward|lottery|"
            r"congratulations.*winner|free gift",
            "Unexpected prize or reward claim",
            25,
        ),
        (
            r"send.*money|transfer.*funds|pay.*fee|"
            r"bank account.*details",
            "Suspicious payment request",
            30,
        ),
    ]

    for pattern, description, points in patterns:
        if re.search(pattern, text):
            indicators.append(description)
            score += points

    urls = re.findall(r"https?://\S+|www\.\S+", text)

    if urls:
        indicators.append("Message contains a URL")
        score += 15

    score = min(score, 100)

    if score >= 50:
        risk = "High"
    elif score >= 25:
        risk = "Medium"
    else:
        risk = "Low"

    if not indicators:
        explanation = (
            "No known warning patterns were detected. "
            "This does not guarantee that the message is safe."
        )
    else:
        explanation = (
            "The message contains one or more patterns "
            "commonly associated with suspicious messages."
        )

    return {
        "risk_level": risk,
        "risk_score": score,
        "indicators": indicators,
        "explanation": explanation,
        "urls_found": urls,
        "method": "rule-based prototype",
    }


@app.get("/")
def root():
    return {"message": "Welcome to ScamShield Lanka API"}


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "project": "ScamShield Lanka",
    }


@app.post("/api/analyze")
def analyze(request: AnalyzeRequest):
    return analyze_message(request.message.strip())
