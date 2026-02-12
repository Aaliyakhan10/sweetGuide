from fastapi import APIRouter, HTTPException
from ..models.sugar_event import SugarEventCreate, SugarResponse
from ..database import supabase
from ..services.reward_engine import reward_engine
from ..services.streak_engine import streak_engine
from ..services.risk_engine import risk_engine
from ..services.gemini_service import gemini_service
from datetime import date, datetime
import math

router = APIRouter(prefix="/events", tags=["events"])

@router.post("/sugar", response_model=SugarResponse)
async def log_sugar_event(event_data: SugarEventCreate):
    user_id = str(event_data.user_id)
    today = date.today().isoformat()
    
    # 1. Fetch User Data for calculation
    user_resp = supabase.table("users").select("*").eq("id", user_id).execute()
    if not user_resp.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_resp.data[0]
    
    # 2. Estimate sugar grams (rough heuristic)
    intensity_grams = {"low": 10, "medium": 25, "high": 50}
    grams = intensity_grams.get(event_data.intensity.lower(), 25)
    
    # 3. Step 1: Insert sugar event
    event_resp = supabase.table("sugar_events").insert({
        "user_id": user_id,
        "sugar_type": event_data.sugar_type,
        "intensity": event_data.intensity,
        "estimated_grams": grams
    }).execute()
    
    if not event_resp.data:
        raise HTTPException(status_code=500, detail="Failed to log event")
    sugar_event_db = event_resp.data[0]
    
    # 4. Step 2 & 3: Upsert daily_state & Update streak
    # Get current daily state
    state_resp = supabase.table("daily_state").select("*").eq("user_id", user_id).eq("date", today).execute()
    current_state = state_resp.data[0] if state_resp.data else {
        "user_id": user_id,
        "date": today,
        "step_count": 0,
        "sleep_hours": 7,
        "sugar_events": 0,
        "xp_earned": 0
    }
    
    new_sugar_count = current_state["sugar_events"] + 1
    new_streak = streak_engine.update_streak(user_id)
    
    # 5. Step 4: Calculate XP
    # Milestone logic: 1st, 5th, 10th sugar event of day? No, milestone based on streak days
    # Milestone if new_streak is 1, 3, 7, etc.
    is_milestone = new_streak in [1, 3, 7, 14, 30]
    xp_awarded = reward_engine.calculate_xp(user_id, event_data.intensity, is_milestone)
    
    # Update Daily State & User XP
    supabase.table("daily_state").upsert({
        "user_id": user_id,
        "date": today,
        "sugar_events": new_sugar_count,
        "xp_earned": current_state["xp_earned"] + xp_awarded
    }).execute()
    
    supabase.table("users").update({
        "total_xp": user["total_xp"] + xp_awarded
    }).eq("id", user_id).execute()
    
    # 6. Step 5: Calculate risk score
    # Fetch frequency (rolling 7-day)
    events_7d_resp = supabase.table("sugar_events").select("id").eq("user_id", user_id).execute()
    freq = (len(events_7d_resp.data) or 1) / 7.0
    
    norm_features = risk_engine.normalize_features({
        "bmi": user["bmi"],
        "steps_today": current_state.get("step_count", 2000),
        "sleep_hours": current_state.get("sleep_hours", 6),
        "sugar_frequency": freq,
        "intensity": event_data.intensity
    })
    risk_prob = risk_engine.calculate_risk_probability(norm_features)
    risk_lvl = risk_engine.get_risk_level(risk_prob)
    
    # 7. Step 6: Call Gemini
    gemini_resp = await gemini_service.generate_insight_and_action({
        "age": user["age"],
        "bmi": user["bmi"],
        "steps_today": current_state.get("step_count", 2000),
        "sleep_hours": current_state.get("sleep_hours", 6),
        "risk_level": risk_lvl,
        "sugar_type": event_data.sugar_type
    })
    
    # 8. Step 7: Insert action
    action_resp = supabase.table("actions").insert({
        "user_id": user_id,
        "sugar_event_id": sugar_event_db["id"],
        "action_type": "micro-action",
        "label": gemini_resp["action"],
        "completed": False
    }).execute()
    
    action_db = action_resp.data[0]
    
    # 9. Step 8: Return response
    return {
        "xp_awarded": xp_awarded,
        "streak": new_streak,
        "insight": gemini_resp["insight"],
        "action": {
            "id": action_db["id"],
            "label": action_db["label"]
        }
    }
