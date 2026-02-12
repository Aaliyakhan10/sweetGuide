from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .routes import users, events, health, actions

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend for SweetShield behavioral sugar logger"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(users.router)
app.include_router(events.router)
app.include_router(health.router)
app.include_router(actions.router)

@app.get("/")
async def root():
    return {
        "message": "Welcome to SweetShield API",
        "status": "online",
        "version": settings.VERSION
    }
