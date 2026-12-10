from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=255, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    phone: str = Field(default="", max_length=40)


class ItemCreate(BaseModel):
    user_id: int
    report_type: str = Field(pattern="^(lost|found)$")
    title: str = Field(min_length=2, max_length=160)
    description: str = Field(min_length=3, max_length=3000)
    category: str = Field(min_length=2, max_length=60)
    location: str = Field(min_length=2, max_length=120)
    occurred_at: datetime


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    phone: str


class ItemOut(BaseModel):
    id: int
    user_id: int
    owner_name: str
    report_type: str
    title: str
    description: str
    category: str
    location: str
    occurred_at: datetime
    image_url: str | None
    status: str
    created_at: datetime


class MatchOut(BaseModel):
    id: int
    lost_item_id: int
    found_item_id: int
    confidence: float
    score_breakdown: dict
    status: str
    created_at: datetime
    lost_item: ItemOut
    found_item: ItemOut


class QuestionOut(BaseModel):
    id: int
    question: str
    is_correct: bool | None


class AnswerIn(BaseModel):
    user_id: int
    answers: list[str] = Field(min_length=3, max_length=3)


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    title: str
    message: str
    type: str
    is_read: bool
    related_item_id: int | None
    related_match_id: int | None
    created_at: datetime
