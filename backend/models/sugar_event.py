from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional
from uuid import UUID

class SugarEventBase(BaseModel):
    sugar_type: str
    intensity: str

class SugarEventCreate(SugarEventBase):
    user_id: UUID

class SugarEvent(SugarEventBase):
    id: int
    user_id: UUID
    timestamp: datetime
    estimated_grams: float
    
    model_config = ConfigDict(from_attributes=True)

class Action(BaseModel):
    id: int
    label: str

class SugarResponse(BaseModel):
    xp_awarded: int
    streak: int
    insight: str
    action: Action
