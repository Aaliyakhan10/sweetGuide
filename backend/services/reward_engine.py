import random
from datetime import datetime

class RewardEngine:
    @staticmethod
    def calculate_xp(user_id: str, intensity: str, is_milestone: bool = False) -> int:
        """
        Calculates XP earned for a sugar event.
        - Base XP: 5
        - Time bonus (before 6pm): +3
        - Streak milestone: +5
        - Random bonus (20% chance): +2
        """
        base_xp = 5
        
        # Time bonus
        current_hour = datetime.now().hour
        time_bonus = 3 if current_hour < 18 else 0
        
        # Milestone bonus
        milestone_bonus = 5 if is_milestone else 0
        
        # Random surprise bonus (20% probability)
        random_bonus = 2 if random.random() < 0.2 else 0
        
        # Intensity factor (higher intensity slightly more XP for transparency/honesty)
        intensity_bonus = 2 if intensity.lower() == "high" else (1 if intensity.lower() == "medium" else 0)
        
        total_xp = base_xp + time_bonus + milestone_bonus + random_bonus + intensity_bonus
        return total_xp

reward_engine = RewardEngine()
