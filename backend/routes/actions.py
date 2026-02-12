from fastapi import APIRouter, HTTPException
from ..database import supabase
from datetime import datetime, date

router = APIRouter(prefix="/actions", tags=["actions"])

@router.post("/{action_id}/complete")
async def complete_action(action_id: int):
    # Get action
    action_resp = supabase.table("actions").select("*").eq("id", action_id).execute()
    if not action_resp.data:
        raise HTTPException(status_code=404, detail="Action not found")
    
    action = action_resp.data[0]
    if action["completed"]:
        return {"status": "already_completed", "xp_bonus": 0}
    
    # Mark as completed
    now = datetime.now()
    supabase.table("actions").update({
        "completed": True,
        "completed_at": now.isoformat()
    }).eq("id", action_id).execute()
    
    # Award Bonus XP (fixed bonus for completion)
    bonus_xp = 10
    user_id = action["user_id"]
    
    # Update user XP
    user_resp = supabase.table("users").select("total_xp").eq("id", user_id).execute()
    current_total_xp = user_resp.data[0]["total_xp"]
    
    supabase.table("users").update({
        "total_xp": current_total_xp + bonus_xp
    }).eq("id", user_id).execute()
    
    # Update today's XP in daily state
    today = date.today().isoformat()
    state_resp = supabase.table("daily_state").select("xp_earned").eq("user_id", user_id).eq("date", today).execute()
    if state_resp.data:
        supabase.table("daily_state").update({
            "xp_earned": state_resp.data[0]["xp_earned"] + bonus_xp
        }).eq("user_id", user_id).eq("date", today).execute()
        
    return {"status": "success", "xp_bonus": bonus_xp}
