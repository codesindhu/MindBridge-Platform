#!/usr/bin/env python3
"""
Advanced Sentiment Analysis Script for MindBridge Mental Health Platform

This script performs sentiment analysis with specialized crisis detection
for mental health conversations. It uses TextBlob for basic sentiment
and implements custom crisis detection algorithms.

Usage: python sentiment.py "text to analyze"
Output: JSON object with sentiment and crisis analysis
"""

import sys
import json
import re
import os
from datetime import datetime

try:
    from textblob import TextBlob
except ImportError:
    print(json.dumps({"error": "TextBlob not installed. Run: pip install textblob"}))
    sys.exit(1)

# Load crisis keywords
def load_crisis_keywords():
    """Load crisis keywords from JSON file"""
    try:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        keywords_file = os.path.join(script_dir, 'crisis-keywords.json')
        
        with open(keywords_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        # Fallback to hardcoded keywords if file not found
        return {
            "immediate_danger": [
                "kill myself", "end my life", "suicide", "want to die",
                "not worth living", "better off dead"
            ],
            "self_harm": [
                "hurt myself", "self harm", "cut myself", "cutting",
                "overdose", "pills", "razor", "blade"
            ],
            "methods": [
                "rope", "hang myself", "jump off", "bridge",
                "gun", "knife", "poison", "carbon monoxide"
            ],
            "emotional_crisis": [
                "hopeless", "worthless", "burden", "give up",
                "cant go on", "can't take it", "no point", "pointless",
                "empty inside", "nothing left", "tired of living"
            ],
            "help_seeking": [
                "help me", "need help", "someone help", "please help",
                "cant cope", "can't handle", "desperate", "emergency"
            ],
            "isolation": [
                "alone", "nobody cares", "no one understands",
                "isolated", "abandoned", "lonely", "no friends"
            ],
            "plan_indicators": [
                "plan", "planning", "decided", "will", "going to",
                "tonight", "today", "soon", "final", "goodbye"
            ],
            "previous_attempts": [
                "tried before", "attempted", "last time", "again",
                "still here", "failed", "didn't work"
            ]
        }

def analyze_sentiment_basic(text):
    """Basic sentiment analysis using TextBlob"""
    try:
        blob = TextBlob(text)
        return {
            "polarity": blob.sentiment.polarity,
            "subjectivity": blob.sentiment.subjectivity
        }
    except Exception as e:
        return {
            "polarity": 0.0,
            "subjectivity": 0.0,
            "error": str(e)
        }

def detect_crisis_patterns(text, keywords_dict):
    """Advanced crisis detection using pattern matching and scoring"""
    text_lower = text.lower().strip()
    
    # Initialize crisis analysis
    crisis_analysis = {
        "indicators": [],
        "categories": {},
        "severity_scores": {},
        "total_score": 0,
        "risk_factors": []
    }
    
    # Analyze each category of crisis indicators
    for category, keywords in keywords_dict.items():
        category_score = 0
        category_matches = []
        
        for keyword in keywords:
            if keyword.lower() in text_lower:
                category_matches.append(keyword)
                # Weight different categories
                if category == "immediate_danger":
                    category_score += 1.0
                elif category == "self_harm":
                    category_score += 0.8
                elif category == "methods":
                    category_score += 0.9
                elif category == "plan_indicators":
                    category_score += 0.7
                elif category == "help_seeking":
                    category_score += 0.3  # Positive indicator
                else:
                    category_score += 0.5
        
        if category_matches:
            crisis_analysis["categories"][category] = category_matches
            crisis_analysis["severity_scores"][category] = category_score
            crisis_analysis["indicators"].extend(category_matches[:3])  # Limit indicators
    
    # Calculate total crisis score
    crisis_analysis["total_score"] = sum(crisis_analysis["severity_scores"].values())
    
    # Contextual analysis
    contextual_factors = analyze_context(text_lower)
    crisis_analysis["risk_factors"] = contextual_factors["factors"]
    crisis_analysis["total_score"] += contextual_factors["score"]
    
    # Temporal urgency analysis
    temporal_urgency = analyze_temporal_urgency(text_lower)
    crisis_analysis["total_score"] += temporal_urgency["score"]
    crisis_analysis["risk_factors"].extend(temporal_urgency["factors"])
    
    return crisis_analysis

def analyze_context(text):
    """Analyze contextual factors that increase crisis risk"""
    context = {"score": 0, "factors": []}
    
    # Isolation indicators
    isolation_patterns = [
        r'\b(all\s+alone|completely\s+alone|totally\s+alone)\b',
        r'\b(nobody\s+cares|no\s+one\s+cares)\b',
        r'\b(everyone\s+left|everyone\s+gone)\b'
    ]
    
    for pattern in isolation_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            context["score"] += 0.3
            context["factors"].append("extreme_isolation")
            break
    
    # Finality indicators
    finality_patterns = [
        r'\b(last\s+time|final\s+message|goodbye\s+forever)\b',
        r'\b(this\s+is\s+it|cant\s+take\s+anymore|had\s+enough)\b',
        r'\b(giving\s+up|done\s+trying|no\s+more)\b'
    ]
    
    for pattern in finality_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            context["score"] += 0.5
            context["factors"].append("finality_language")
            break
    
    # Hopelessness intensity
    hopelessness_patterns = [
        r'\b(never\s+get\s+better|always\s+be\s+like\s+this)\b',
        r'\b(no\s+way\s+out|trapped\s+forever)\b',
        r'\b(pointless\s+to\s+try|waste\s+of\s+space)\b'
    ]
    
    for pattern in hopelessness_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            context["score"] += 0.4
            context["factors"].append("deep_hopelessness")
            break
    
    # Pain expression intensity
    pain_intensifiers = ["unbearable", "excruciating", "overwhelming", "crushing", "destroying"]
    pain_count = sum(1 for word in pain_intensifiers if word in text)
    if pain_count > 0:
        context["score"] += min(pain_count * 0.2, 0.6)
        context["factors"].append("intense_emotional_pain")
    
    return context

def analyze_temporal_urgency(text):
    """Analyze temporal urgency indicators"""
    urgency = {"score": 0, "factors": []}
    
    # Immediate time indicators
    immediate_time = [
        "right now", "tonight", "today", "this minute",
        "immediately", "cant wait", "have to now"
    ]
    
    for phrase in immediate_time:
        if phrase in text:
            urgency["score"] += 0.4
            urgency["factors"].append("immediate_timeframe")
            break
    
    # Near-future indicators
    near_future = [
        "soon", "this week", "tomorrow", "later today",
        "before", "when", "after"
    ]
    
    for phrase in near_future:
        if phrase in text:
            urgency["score"] += 0.2
            urgency["factors"].append("near_future_planning")
            break
    
    return urgency

def calculate_crisis_probability(sentiment_score, crisis_analysis, text_length):
    """Calculate overall crisis probability based on multiple factors"""
    
    # Base probability from crisis indicators
    base_probability = min(crisis_analysis["total_score"] * 0.15, 0.8)
    
    # Sentiment contribution (negative sentiment increases probability)
    if sentiment_score < -0.5:
        sentiment_contribution = abs(sentiment_score) * 0.3
    else:
        sentiment_contribution = 0
    
    # Text length factor (very short crisis messages are often more urgent)
    if text_length < 50 and crisis_analysis["total_score"] > 0:
        length_factor = 0.1
    else:
        length_factor = 0
    
    # Help-seeking behavior (slightly reduces immediate crisis risk but indicates need for help)
    help_seeking_adjustment = 0
    if "help_seeking" in crisis_analysis["categories"]:
        help_seeking_adjustment = -0.1
    
    total_probability = base_probability + sentiment_contribution + length_factor + help_seeking_adjustment
    
    return min(max(total_probability, 0), 1)

def determine_severity_level(crisis_probability, crisis_analysis):
    """Determine crisis severity level"""
    
    # Check for immediate danger indicators
    if "immediate_danger" in crisis_analysis["categories"] or \
       "methods" in crisis_analysis["categories"]:
        if crisis_probability > 0.6:
            return "critical"
        else:
            return "high"
    
    # Check for self-harm indicators
    if "self_harm" in crisis_analysis["categories"]:
        if crisis_probability > 0.5:
            return "high"
        else:
            return "medium"
    
    # Check for plan indicators
    if "plan_indicators" in crisis_analysis["categories"]:
        if crisis_probability > 0.4:
            return "high"
        else:
            return "medium"
    
    # General severity based on probability
    if crisis_probability > 0.7:
        return "critical"
    elif crisis_probability > 0.5:
        return "high"
    elif crisis_probability > 0.3:
        return "medium"
    else:
        return "low"

def analyze_sentiment_comprehensive(text):
    """Comprehensive sentiment analysis with crisis detection"""
    
    if not text or not isinstance(text, str):
        return {
            "error": "Invalid input text",
            "polarity": 0,
            "label": "neutral",
            "is_crisis": False,
            "crisis_score": 0
        }
    
    # Clean and prepare text
    text = text.strip()
    text_length = len(text.split())
    
    # Load crisis keywords
    keywords_dict = load_crisis_keywords()
    
    # Basic sentiment analysis
    sentiment_result = analyze_sentiment_basic(text)
    polarity = sentiment_result.get("polarity", 0)
    
    # Determine sentiment label
    if polarity > 0.1:
        label = "positive"
    elif polarity < -0.3:
        label = "negative"
    else:
        label = "neutral"
    
    # Crisis pattern detection
    crisis_analysis = detect_crisis_patterns(text, keywords_dict)
    
    # Calculate crisis probability
    crisis_probability = calculate_crisis_probability(polarity, crisis_analysis, text_length)
    
    # Determine if this constitutes a crisis
    is_crisis = crisis_probability > 0.3 or \
                (polarity < -0.7 and crisis_analysis["total_score"] > 0) or \
                "immediate_danger" in crisis_analysis["categories"]
    
    # Determine severity
    severity = determine_severity_level(crisis_probability, crisis_analysis)
    
    # Prepare final result
    result = {
        "polarity": round(polarity, 3),
        "subjectivity": round(sentiment_result.get("subjectivity", 0), 3),
        "label": label,
        "confidence": round(abs(polarity), 3),
        "is_crisis": is_crisis,
        "crisis_score": round(crisis_probability, 3),
        "severity": severity,
        "crisis_indicators": crisis_analysis["indicators"][:5],  # Limit to 5
        "crisis_categories": list(crisis_analysis["categories"].keys()),
        "risk_factors": crisis_analysis["risk_factors"][:3],  # Limit to 3
        "word_count": text_length,
        "processed_at": datetime.now().isoformat(),
        "analysis_version": "1.2.0"
    }
    
    # Add confidence score for crisis detection
    if is_crisis:
        confidence_factors = len(crisis_analysis["categories"]) + len(crisis_analysis["risk_factors"])
        result["crisis_confidence"] = min(confidence_factors * 0.2, 1.0)
    else:
        result["crisis_confidence"] = 0.0
    
    return result

def main():
    """Main function to process command line input"""
    if len(sys.argv) < 2:
        print(json.dumps({
            "error": "No input text provided",
            "usage": "python sentiment.py 'text to analyze'"
        }))
        sys.exit(1)
    
    try:
        input_text = sys.argv[1]
        result = analyze_sentiment_comprehensive(input_text)
        print(json.dumps(result, ensure_ascii=False, indent=None))
        
    except Exception as e:
        print(json.dumps({
            "error": f"Analysis failed: {str(e)}",
            "polarity": 0,
            "label": "neutral",
            "is_crisis": False,
            "crisis_score": 0,
            "processed_at": datetime.now().isoformat()
        }))
        sys.exit(1)

if __name__ == "__main__":
    main()
