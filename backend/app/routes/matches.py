import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.agents.notification_agent import NotificationAgent
from app.agents.orchestrator import run_matching
from app.agents.resolution_agent import ResolutionAgent
from app.database import get_db
from app.models import AgentLog, Item, Match
from app.routes.items import serialize

router = APIRouter(prefix="/api/matches", tags=["matches"])


def output(match):
    return {
        "id": match.id, "lost_item_id": match.lost_item_id, "found_item_id": match.found_item_id,
        "confidence": match.confidence, "score_breakdown": json.loads(match.score_breakdown_json),
        "status": match.status, "created_at": match.created_at,
        "lost_item": serialize(match.lost_item), "found_item": serialize(match.found_item),
    }


@router.post("/run/{item_id}")
def run(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    matches = run_matching(db, item)
    for match in matches:
        db.add(AgentLog(match_id=match.id, agent_name="MatchingAgent", action="Compared reports",
                        reasoning=f"Weighted image, text, category, location, and time signals; confidence is {match.confidence:.1f}%."))
        if match.status == "verification":
            db.add(AgentLog(match_id=match.id, agent_name="VerificationAgent", action="Prepared ownership check",
                            reasoning="Created three private-detail questions from the found report."))
            db.add(AgentLog(match_id=match.id, agent_name="NotificationAgent", action="Sent in-app match alerts",
                            reasoning="Notified both report owners about a high-confidence possible match."))
    db.commit()
    return {"matches": [output(match) for match in matches], "message": f"Matching complete: {len(matches)} candidate(s) found."}


@router.get("")
def list_matches(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Match)
    if status:
        query = query.filter(Match.status == status)
    return [output(match) for match in query.order_by(Match.created_at.desc()).all()]


@router.get("/{match_id}")
def get_match(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    return output(match)


@router.post("/{match_id}/confirm")
def confirm(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    ResolutionAgent().resolve(db, match)
    db.add(AgentLog(match_id=match.id, agent_name="ResolutionAgent", action="Confirmed recovery",
                    reasoning="A report owner confirmed the hand-off; both item records are now resolved."))
    db.commit()
    return output(match)


@router.post("/{match_id}/reject")
def reject(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    match.status = "rejected"
    match.lost_item.status = "open"
    match.found_item.status = "open"
    db.add(AgentLog(match_id=match.id, agent_name="VerificationAgent", action="Rejected candidate",
                    reasoning="Ownership could not be verified; both reports are available for another match."))
    db.commit()
    return output(match)
