from datetime import datetime

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.agents.intake_agent import IntakeAgent
from app.database import get_db
from app.models import AgentLog, Item, User
from app.schemas import ItemCreate, ItemOut

router = APIRouter(prefix="/api/items", tags=["items"])


def serialize(item):
    return ItemOut(
        id=item.id, user_id=item.user_id, owner_name=item.user.name,
        report_type=item.report_type, title=item.title, description=item.description,
        category=item.category, location=item.location, occurred_at=item.occurred_at,
        image_url=f"/uploads/{item.image_path}" if item.image_path else None,
        status=item.status, created_at=item.created_at,
    )


@router.post("", response_model=ItemOut)
async def create_item(
    user_id: int = Form(...), report_type: str = Form(...), title: str = Form(...),
    description: str = Form(...), category: str = Form(...), location: str = Form(...),
    occurred_at: datetime = Form(...), image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    try:
        payload = ItemCreate.model_validate({
            "user_id": user_id, "report_type": report_type, "title": title,
            "description": description, "category": category, "location": location,
            "occurred_at": occurred_at,
        })
    except ValidationError as exc:
        raise HTTPException(status_code=422, detail=exc.errors()) from exc
    if not db.get(User, user_id):
        raise HTTPException(status_code=404, detail="User not found. Create a user first.")
    try:
        item = await IntakeAgent().create_item(db, payload.model_dump(), image)
        db.add(AgentLog(agent_name="IntakeAgent", action=f"Created {item.report_type} report",
                        reasoning=f"Validated the {item.category} report, normalized its location, and processed its image hash."))
        db.commit()
        db.refresh(item)
        return serialize(item)
    except Exception:
        db.rollback()
        raise


@router.get("", response_model=list[ItemOut])
def list_items(
    type: str | None = Query(None, pattern="^(lost|found)$"), status: str | None = None,
    category: str | None = None, q: str | None = None, db: Session = Depends(get_db),
):
    query = db.query(Item)
    if type:
        query = query.filter(Item.report_type == type)
    if status:
        query = query.filter(Item.status == status)
    if category:
        query = query.filter(Item.category.ilike(f"%{category}%"))
    if q:
        query = query.filter((Item.title.ilike(f"%{q}%")) | (Item.description.ilike(f"%{q}%")) | (Item.location.ilike(f"%{q}%")))
    return [serialize(item) for item in query.order_by(Item.created_at.desc()).all()]


@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    return serialize(item)


@router.delete("/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    db.delete(item)
    db.commit()
    return {"message": "Item deleted."}
