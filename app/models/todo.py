from sqlmodel import Field, SQLModel, Relationship
from typing import Optional
from datetime import datetime


class TodoBase(SQLModel):
    title: str = Field(index=True)
    description: Optional[str] = None
    completed: bool = False
    user_id: int = Field(foreign_key="user.id")


class Todo(TodoBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
