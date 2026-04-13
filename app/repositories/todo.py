from sqlmodel import Session, select
from app.models.todo import Todo


class TodoRepository:
    def __init__(self, session: Session):
        self.session = session

    def get_user_todos(self, user_id: int) -> list[Todo]:
        """Get all todos for a specific user"""
        todos = self.session.exec(
            select(Todo).where(Todo.user_id == user_id).order_by(Todo.created_at.desc())
        ).all()
        return todos

    def get_todo_by_id(self, todo_id: int, user_id: int) -> Todo | None:
        """Get a specific todo by ID for a user"""
        todo = self.session.exec(
            select(Todo).where(
                (Todo.id == todo_id) & (Todo.user_id == user_id)
            )
        ).first()
        return todo

    def create_todo(self, todo: Todo) -> Todo:
        """Create a new todo"""
        self.session.add(todo)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def update_todo(self, todo: Todo) -> Todo:
        """Update an existing todo"""
        self.session.add(todo)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def delete_todo(self, todo_id: int, user_id: int) -> bool:
        """Delete a todo"""
        todo = self.get_todo_by_id(todo_id, user_id)
        if todo:
            self.session.delete(todo)
            self.session.commit()
            return True
        return False
