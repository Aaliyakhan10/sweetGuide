from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class UserBase(BaseModel):
    age: int
    height_cm: float
    weight_kg: float
    gender: str

class UserCreate(UserBase):
    pass

class User(UserBase):
    id: UUID
    is_anonymous: bool
    bmi: float
    total_xp: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class UserState(BaseModel):
    streak: int
    today_sugar_count: int
    xp_today: int
    total_xp: int
    risk_level: str
