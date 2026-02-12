import math
from typing import Dict, Any

class RiskEngine:
    @staticmethod
    def calculate_risk_probability(features: Dict[str, float]) -> float:
        """
        Calculates sugar risk probability using a logistic function.
        Z = w1*B_norm + w2*S_norm + w3*L_norm + w4*F + w5*E_norm + b
        """
        # Weights (manually tuned)
        weights = {
            "bmi": 0.25,
            "steps": 0.2,
            "sleep": 0.15,
            "frequency": 0.1,
            "intensity": 0.3
        }
        bias = -0.5
        
        # Calculate Z
        z = (
            weights["bmi"] * features.get("bmi_norm", 0) +
            weights["steps"] * features.get("steps_norm", 0) +
            weights["sleep"] * features.get("sleep_norm", 0) +
            weights["frequency"] * features.get("frequency_norm", 0) +
            weights["intensity"] * features.get("intensity_norm", 0) +
            bias
        )
        
        # Logistic (Sigmoid) function
        probability = 1 / (1 + math.exp(-z))
        return probability

    @staticmethod
    def get_risk_level(probability: float) -> str:
        if probability < 0.33:
            return "low"
        elif probability < 0.66:
            return "medium"
        else:
            return "high"

    @staticmethod
    def normalize_features(data: Dict[str, Any]) -> Dict[str, float]:
        """
        Normalizes input data for the risk engine.
        """
        # Normalization formulas from ROOT ARCHITECTURE
        bmi_norm = (data.get("bmi", 22) - 18) / (35 - 18)
        bmi_norm = max(0, min(1, bmi_norm))
        
        steps_norm = 1 - (data.get("steps_today", 5000) / 10000)
        steps_norm = max(0, min(1, steps_norm))
        
        sleep_norm = 1 - (data.get("sleep_hours", 7) / 8)
        sleep_norm = max(0, min(1, sleep_norm))
        
        # Frequency (7-day rolling avg normalized to 0-1 range, say 0-5 events/day)
        frequency_norm = data.get("sugar_frequency", 1) / 5
        frequency_norm = max(0, min(1, frequency_norm))
        
        # Intensity
        intensity_map = {"low": 0.3, "medium": 0.6, "high": 1.0}
        intensity_norm = intensity_map.get(data.get("intensity", "medium").lower(), 0.6)
        
        return {
            "bmi_norm": bmi_norm,
            "steps_norm": steps_norm,
            "sleep_norm": sleep_norm,
            "frequency_norm": frequency_norm,
            "intensity_norm": intensity_norm
        }

risk_engine = RiskEngine()
