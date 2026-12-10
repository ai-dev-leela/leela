from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AgentLog, Item, Match

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    logs = db.query(AgentLog).order_by(AgentLog.created_at.desc()).limit(12).all()
    return {
        "total_lost": db.query(Item).filter_by(report_type="lost").count(),
        "total_found": db.query(Item).filter_by(report_type="found").count(),
        "matches_found": db.query(Match).count(),
        "items_returned": db.query(Item).filter_by(status="resolved").count(),
        "recent_activity": [{"action": x.action, "reasoning": x.reasoning, "agent_name": x.agent_name,
                             "created_at": x.created_at, "match_id": x.match_id} for x in logs],
    }
