import os, json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env")

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise RuntimeError("Missing OPENAI_API_KEY in .env")

client = OpenAI(api_key=api_key)
MODEL_NAME = os.getenv("OPENAI_MODEL")

def analyze_text(text: str):
    """
    Ask OpenAI for sentiment, magnitude, mood, keywords.
    """
    SYSTEM_PROMPT = (
        'You are a strict JSON generator. '
        'Return ONLY valid JSON: '
        '{"sentiment": float 0..1, "magnitude": float 0..1, '
        '"mood": string, "keywords": string[]}'
    )

    resp = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Analyze this text: {text}"},
        ],
        temperature=0,
        response_format={"type": "json_object"},
    )

    try:
        return json.loads(resp.choices[0].message.content)
    except Exception:
        return {
            "sentiment": 0.5,
            "magnitude": 0.3,
            "mood": "neutral",
            "keywords": [],
        }
