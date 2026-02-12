from pydantic import BaseModel
from uuid import UUID

class HealthSync(BaseModel):
    user_id: UUID
    step_count: int
    sleep_hours: float
