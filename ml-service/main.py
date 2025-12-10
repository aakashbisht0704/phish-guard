"""
PhishGuard ML Service
FastAPI service for phishing email detection using ML and RAG
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sentence_transformers import SentenceTransformer
import json
import os

app = FastAPI(title="PhishGuard ML Service", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== Models and Data =====
# Initialize sentence transformer for embeddings
embedding_model = None
vectorizer = None
classifier = None
templates_data = []

# ===== Pydantic Models =====
class EmailRequest(BaseModel):
    text: str

class PredictionResponse(BaseModel):
    score: float  # 0-1 probability
    category: str
    confidence: float

class TemplateMatch(BaseModel):
    template_id: str
    title: str
    category: str
    similarity: float
    snippet: str

class SimilarTemplatesResponse(BaseModel):
    matches: List[TemplateMatch]

# ===== Initialize ML Models =====
def initialize_models():
    """Initialize or train ML models on startup"""
    global vectorizer, classifier, embedding_model, templates_data
    
    # Load sentence transformer for RAG
    print("Loading sentence transformer model...")
    embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
    
    # Load or create dummy classifier
    # In production, you'd load a pre-trained model
    print("Initializing phishing classifier...")
    
    # Sample training data (in production, use a real dataset)
    phishing_samples = [
        "urgent action required verify your account immediately",
        "your account has been suspended click here to reactivate",
        "congratulations you have won click claim prize now",
        "verify your payment information to avoid account closure",
        "suspicious activity detected confirm your identity",
        "your package is waiting click to track shipment",
        "final notice your subscription will expire",
        "reset your password immediately unusual login detected",
        "confirm your bank account details urgent",
        "you have received a secure message click to view"
    ]
    
    safe_samples = [
        "thank you for your order here is your receipt",
        "weekly newsletter with updates and articles",
        "meeting scheduled for tomorrow at 2pm",
        "your monthly statement is now available",
        "welcome to our service here is your confirmation",
        "reminder your appointment is coming up",
        "here are the documents you requested",
        "notification your order has shipped",
        "invoice for your recent purchase",
        "update to our terms of service"
    ]
    
    # Combine samples
    X_train = phishing_samples + safe_samples
    y_train = [1] * len(phishing_samples) + [0] * len(safe_samples)
    
    # Train vectorizer and classifier
    vectorizer = TfidfVectorizer(max_features=500, ngram_range=(1, 2))
    X_train_vec = vectorizer.fit_transform(X_train)
    
    classifier = LogisticRegression(random_state=42)
    classifier.fit(X_train_vec, y_train)
    
    print("Classifier trained successfully")
    
    # Load templates for RAG
    load_templates()
    
    print("ML Service initialized successfully")

def load_templates():
    """Load phishing templates with embeddings for RAG"""
    global templates_data, embedding_model
    
    templates = [
        {
            "id": "t1",
            "title": "Account Suspension Alert",
            "category": "Account Alert",
            "text": "Your account has been temporarily suspended due to unusual activity. Click here to verify your identity and restore access immediately."
        },
        {
            "id": "t2",
            "title": "Prize Winner Notification",
            "category": "Fake Rewards",
            "text": "Congratulations! You have been selected as a winner of our exclusive prize. Click the link below to claim your reward before it expires."
        },
        {
            "id": "t3",
            "title": "Payment Verification Required",
            "category": "Credential Harvesting",
            "text": "We need to verify your payment information. Please update your billing details immediately to avoid service interruption."
        },
        {
            "id": "t4",
            "title": "Security Alert",
            "category": "Credential Harvesting",
            "text": "We detected a suspicious login attempt from an unknown device. Please verify your account credentials by clicking here."
        },
        {
            "id": "t5",
            "title": "Package Delivery Notice",
            "category": "Urgent Action",
            "text": "Your package is waiting for pickup. Click here to track your shipment and schedule delivery."
        },
        {
            "id": "t6",
            "title": "Urgent Password Reset",
            "category": "Credential Harvesting",
            "text": "For your security, you must reset your password immediately. Unusual activity has been detected on your account."
        },
        {
            "id": "t7",
            "title": "Invoice Payment Due",
            "category": "Urgent Payment",
            "text": "Final notice: Your invoice payment is overdue. Click here to pay now and avoid late fees."
        },
        {
            "id": "t8",
            "title": "Tax Refund Notification",
            "category": "Fake Rewards",
            "text": "You are eligible for a tax refund. Click here to submit your information and receive your refund."
        },
        {
            "id": "t9",
            "title": "Bank Account Verification",
            "category": "Credential Harvesting",
            "text": "Your bank account requires immediate verification. Please confirm your account details to maintain access."
        },
        {
            "id": "t10",
            "title": "Subscription Expiration",
            "category": "Urgent Action",
            "text": "Your subscription will expire in 24 hours. Renew now to continue enjoying our services without interruption."
        }
    ]
    
    # Generate embeddings for templates
    for template in templates:
        embedding = embedding_model.encode(template["text"])
        template["embedding"] = embedding
        templates_data.append(template)
    
    print(f"Loaded {len(templates_data)} templates with embeddings")

def categorize_email(text: str, score: float) -> str:
    """Categorize email based on content and score"""
    text_lower = text.lower()
    
    if any(word in text_lower for word in ["password", "login", "credentials", "verify account", "confirm identity"]):
        return "Credential Harvesting"
    elif any(word in text_lower for word in ["payment", "invoice", "bill", "overdue"]):
        return "Urgent Payment"
    elif any(word in text_lower for word in ["prize", "winner", "congratulations", "reward"]):
        return "Fake Rewards"
    elif any(word in text_lower for word in ["suspended", "unusual activity", "security alert", "suspicious"]):
        return "Account Alert"
    elif any(word in text_lower for word in ["urgent", "immediate", "expires", "final notice"]):
        return "Urgent Action"
    else:
        return "General Suspicious" if score > 0.5 else "Legitimate"

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    initialize_models()

@app.get("/")
async def root():
    return {
        "service": "PhishGuard ML Service",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "models_loaded": all([vectorizer, classifier, embedding_model]),
        "templates_count": len(templates_data)
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: EmailRequest):
    """
    Predict if an email is phishing
    Returns score (0-1), category, and confidence
    """
    try:
        if not all([vectorizer, classifier]):
            raise HTTPException(status_code=503, detail="Models not initialized")
        
        # Vectorize input
        X = vectorizer.transform([request.text])
        
        # Get prediction probability
        proba = classifier.predict_proba(X)[0]
        phishing_score = float(proba[1])  # Probability of phishing
        
        # Determine category
        category = categorize_email(request.text, phishing_score)
        
        # Calculate confidence based on how far from 0.5
        confidence = abs(phishing_score - 0.5) * 2
        
        return PredictionResponse(
            score=phishing_score,
            category=category,
            confidence=confidence
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/similar-templates", response_model=SimilarTemplatesResponse)
async def find_similar_templates(request: EmailRequest, top_k: int = 5):
    """
    Find similar phishing templates using RAG (semantic search)
    Returns top-k most similar templates
    """
    try:
        if not embedding_model or not templates_data:
            raise HTTPException(status_code=503, detail="RAG system not initialized")
        
        # Generate embedding for input email
        query_embedding = embedding_model.encode(request.text)
        
        # Calculate cosine similarity with all templates
        similarities = []
        for template in templates_data:
            similarity = np.dot(query_embedding, template["embedding"]) / (
                np.linalg.norm(query_embedding) * np.linalg.norm(template["embedding"])
            )
            similarities.append({
                "template_id": template["id"],
                "title": template["title"],
                "category": template["category"],
                "similarity": float(similarity),
                "snippet": template["text"][:150] + "..." if len(template["text"]) > 150 else template["text"]
            })
        
        # Sort by similarity and get top-k
        similarities.sort(key=lambda x: x["similarity"], reverse=True)
        top_matches = similarities[:top_k]
        
        matches = [TemplateMatch(**match) for match in top_matches]
        
        return SimilarTemplatesResponse(matches=matches)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
