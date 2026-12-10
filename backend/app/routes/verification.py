from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.agents.notification_agent import NotificationAgent
from app.agents.resolution_agent import ResolutionAgent
from app.agents.verification_agent import VerificationAgent
from app.database import get_db
from app.models import AgentLog, Match, VerificationQuestion
from app.schemas import AnswerIn

router = APIRouter(prefix="/api/verification", tags=["verification"])


@router.get("/{match_id}/questions")
def questions(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match or match.status != "verification":
        raise HTTPException(status_code=404, detail="Active verification was not found.")
    rows = db.query(VerificationQuestion).filter_by(match_id=match_id).order_by(VerificationQuestion.id).all()
    return [{"id": q.id, "question": q.question, "is_correct": q.is_correct} for q in rows]


@router.post("/{match_id}/answer")
def answer(match_id: int, body: AnswerIn, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    if match.status != "verification":
        raise HTTPException(status_code=409, detail="This verification is no longer active.")
    if body.user_id != match.lost_item.user_id:
        raise HTTPException(status_code=403, detail="Only the lost-item reporter can answer these questions.")
    rows = db.query(VerificationQuestion).filter_by(match_id=match_id).order_by(VerificationQuestion.id).all()
    if len(rows) != 3:
        raise HTTPException(status_code=409, detail="Verification questions are not available.")
    verifier = VerificationAgent()
    correct = 0
    for row, response in zip(rows, body.answers):
        row.answer = response
        row.is_correct = verifier.answer_correct(response, row.expected_keywords_json)
        correct += bool(row.is_correct)
    match.verification_attempts += 1
    passed = correct >= 2
    retry = not passed and match.verification_attempts < 2
    if passed:
        ResolutionAgent().resolve(db, match)
        db.add(AgentLog(match_id=match.id, agent_name="ResolutionAgent", action="Confirmed ownership",
                        reasoning=f"The reporter correctly answered {correct} of 3 private-detail questions; both reports were resolved."))
    elif not retry:
        match.status = "rejected"
        match.lost_item.status = "open"
        match.found_item.status = "open"
        NotificationAgent().notify_match(db, match)
        db.add(AgentLog(match_id=match.id, agent_name="VerificationAgent", action="Verification unsuccessful",
                        reasoning="The second attempt did not meet the two-answer threshold; reports were reopened."))
    else:
        db.add(AgentLog(match_id=match.id, agent_name="VerificationAgent", action="Retry offered",
                        reasoning=f"Only {correct} of 3 answers matched; one retry remains."))
    db.commit()
    return {"passed": passed, "correct_count": correct, "attempts_remaining": 2 - match.verification_attempts,
            "retry_allowed": retry, "status": match.status}


@router.get("/{match_id}/result")
def result(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found.")
    rows = db.query(VerificationQuestion).filter_by(match_id=match_id).order_by(VerificationQuestion.id).all()
    return {"match_id": match_id, "status": match.status, "attempts": match.verification_attempts,
            "correct_count": sum(bool(q.is_correct) for q in rows if q.is_correct is not None)}
