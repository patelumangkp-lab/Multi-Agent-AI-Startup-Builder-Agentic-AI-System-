import os
from dotenv import load_dotenv

load_dotenv(override=True)
print("GROQ:", os.getenv("GROQ_API_KEY")[:10] if os.getenv("GROQ_API_KEY") else None)
print("GEMINI:", os.getenv("GEMINI_API_KEY")[:10] if os.getenv("GEMINI_API_KEY") else None)
