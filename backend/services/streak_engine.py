from datetime import date, timedelta
from ..database import supabase

class StreakEngine:
    @staticmethod
    def update_streak(user_id: str) -> int:
        """
        Updates the user's streak in the database.
        Returns the new streak count.
        """
        today = date.today()
        yesterday = today - timedelta(days=1)
        
        # Get current streak info
        response = supabase.table("streaks").select("*").eq("user_id", user_id).execute()
        
        if not response.data:
            # Create first streak
            supabase.table("streaks").insert({
                "user_id": user_id,
                "current_streak": 1,
                "last_active_date": today.isoformat()
            }).execute()
            return 1
        
        streak_data = response.data[0]
        last_active = date.fromisoformat(streak_data["last_active_date"])
        current_streak = streak_data["current_streak"]
        
        if last_active == today:
            # Already active today, streak remains same
            return current_streak
        elif last_active == yesterday:
            # Active yesterday, increment streak
            new_streak = current_streak + 1
            supabase.table("streaks").update({
                "current_streak": new_streak,
                "last_active_date": today.isoformat()
            }).eq("user_id", user_id).execute()
            return new_streak
        else:
            # Streak broken
            supabase.table("streaks").update({
                "current_streak": 1,
                "last_active_date": today.isoformat()
            }).eq("user_id", user_id).execute()
            return 1

streak_engine = StreakEngine()
