from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.seed import load_seed

router = APIRouter(prefix="/api/seed", tags=["demo"])


@router.post("")
def seed(db: Session = Depends(get_db)):
    return load_seed(db)
