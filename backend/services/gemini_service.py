import google.generativeai as genai
import json
from ..config import settings

class GeminiService:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-pro')

    async def generate_insight_and_action(self, context: dict) -> dict:
        """
        Generates insight and action via Gemini API.
        """
        prompt = f"""
        Role: Behavioral Psychology Coach
        Context:
        User Age: {context.get('age')}
        BMI: {context.get('bmi')}
        Steps Today: {context.get('steps_today')}
        Sleep Hours: {context.get('sleep_hours')}
        Risk Level: {context.get('risk_level')}
        Sugar Item: {context.get('sugar_type')}
        
        Task:
        Generate 1 short cause-effect behavioral insight and 1 immediate corrective micro-action.
        Non-medical. Friendly. Psychological edge.
        
        Return ONLY valid JSON in this format:
        {{
            "insight": "short sentence describing why this sugar event matters now",
            "action": "short immediate action string"
        }}
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Find JSON in response text if present
            text = response.text
            start = text.find('{')
            end = text.rfind('}') + 1
            if start != -1 and end != -1:
                return json.loads(text[start:end])
            else:
                return self.get_fallback_response(context['risk_level'])
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return self.get_fallback_response(context['risk_level'])

    def get_fallback_response(self, risk_level: str) -> dict:
        if risk_level == "high":
            return {
                "insight": "High intensity sugar intake can lead to major energy crashes.",
                "action": "Drink 500ml of water and take a 10-minute walk."
            }
        elif risk_level == "medium":
            return {
                "insight": "Your body might be seeking energy due to today's activity levels.",
                "action": "Brisk walk for 5 minutes."
            }
        else:
            return {
                "insight": "A small treat is fine, but watch the next few hours.",
                "action": "Sip some water."
            }

gemini_service = GeminiService()
