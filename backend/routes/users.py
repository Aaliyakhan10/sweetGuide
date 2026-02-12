from fastapi import APIRouter, HTTPException
from ..models.user import UserCreate, User, UserState
from ..database import supabase
from ..services.risk_engine import risk_engine
from datetime import date
from uuid import UUID

router = APIRouter(prefix="/users", tags=["users"])

@router.post("/anonymous-init", response_model=User)
async def init_anonymous_user(user_data: UserCreate):
    # Calculate BMI
    bmi = user_data.weight_kg / ((user_data.height_cm / 100) ** 2)
    
    # Insert user
    user_resp = supabase.table("users").insert({
        "age": user_data.age,
        "height_cm": user_data.height_cm,
        "weight_kg": user_data.weight_kg,
        "gender": user_data.gender,
        "bmi": bmi,
        "is_anonymous": True
    }).execute()
    
    if not user_resp.data:
        raise HTTPException(status_code=500, detail="Failed to create user")
    
    user = user_resp.data[0]
    user_id = user["id"]
    
    # Insert initial streak row
    supabase.table("streaks").insert({
        "user_id": user_id,
        "current_streak": 0,
        "last_active_date": None
    }).execute()
    
    # Insert initial daily state
    supabase.table("daily_state").upsert({
        "user_id": user_id,
        "date": date.today().isoformat(),
        "step_count": 0,
        "sleep_hours": 0,
        "sugar_events": 0,
        "xp_earned": 0
    }).execute()
    
    return user

@router.get("/{user_id}/state", response_model=UserState)
async def get_user_state(user_id: UUID):
    # Get user
    user_resp = supabase.table("users").select("total_xp, bmi, age, height_cm, weight_kg").eq("id", str(user_id)).execute()
    if not user_resp.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = user_resp.data[0]
    
    # Get streak
    streak_resp = supabase.table("streaks").select("current_streak").eq("user_id", str(user_id)).execute()
    streak = streak_resp.data[0]["current_streak"] if streak_resp.data else 0
    
    # Get today's daily state
    today = date.today().isoformat()
    state_resp = supabase.table("daily_state").select("*").eq("user_id", str(user_id)).eq("date", today).execute()
    
    today_state = state_resp.data[0] if state_resp.data else {
        "sugar_events": 0,
        "xp_earned": 0,
        "step_count": 0,
        "sleep_hours": 0
    }
    
    # Calculate Risk Level dynamically
    # For dynamic risk, we need frequency (7-day avg)
    # Simple freq for now: average of events in last 7 days
    events_7d = supabase.table("sugar_events").select("id").eq("user_id", str(user_id)).execute()
    freq = len(events_7d.data) / 7.0
    
    features = risk_engine.normalize_features({
        "bmi": user_data["bmi"],
        "steps_today": today_state.get("step_count", 0),
        "sleep_hours": today_state.get("sleep_hours", 7),
        "sugar_frequency": freq,
        "intensity": "medium" # default for state check
    })
    prob = risk_engine.calculate_risk_probability(features)
    risk_level = risk_engine.get_risk_level(prob)
    
    return {
        "streak": streak,
        "today_sugar_count": today_state.get("sugar_events", 0),
        "xp_today": today_state.get("xp_earned", 0),
        "total_xp": user_data["total_xp"],
        "risk_level": risk_level
    }
