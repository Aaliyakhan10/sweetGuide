from fastapi import APIRouter, HTTPException
from ..models.health import HealthSync
from ..database import supabase
from datetime import date

router = APIRouter(prefix="/health", tags=["health"])

@router.post("/sync")
async def sync_health_data(data: HealthSync):
    today = date.today().isoformat()
    
    # Upsert daily state with new health data
    # We use a select first to get current values if any, then upsert
    current = supabase.table("daily_state").select("*").eq("user_id", str(data.user_id)).eq("date", today).execute()
    
    if current.data:
        resp = supabase.table("daily_state").update({
            "step_count": data.step_count,
            "sleep_hours": data.sleep_hours
        }).eq("user_id", str(data.user_id)).eq("date", today).execute()
    else:
        resp = supabase.table("daily_state").insert({
            "user_id": str(data.user_id),
            "date": today,
            "step_count": data.step_count,
            "sleep_hours": data.sleep_hours,
            "sugar_events": 0,
            "xp_earned": 0
        }).execute()
        
    if not resp.data:
        raise HTTPException(status_code=500, detail="Failed to sync health data")
        
    return {"status": "success", "data": resp.data[0]}
