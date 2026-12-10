from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import Base, engine
from app.routes import dashboard, items, matches, notifications, seed, users, verification
from app.services.image_service import UPLOAD_DIR

Base.metadata.create_all(bind=engine)
app = FastAPI(title="The Lost & Found Detective", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
for router in (users.router, items.router, matches.router, verification.router,
               notifications.router, dashboard.router, seed.router):
    app.include_router(router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "The Lost & Found Detective"}
