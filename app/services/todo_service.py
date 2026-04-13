from app.repositories.todo import TodoRepository
from app.models.todo import Todo
from app.schemas.todo import TodoCreate, TodoUpdate


class TodoService:
    def __init__(self, repo: TodoRepository):
        self.repo = repo

    def get_user_todos(self, user_id: int) -> list[Todo]:
        """Get all todos for a user"""
        return self.repo.get_user_todos(user_id)

    def get_todo(self, todo_id: int, user_id: int) -> Todo | None:
        """Get a specific todo"""
        return self.repo.get_todo_by_id(todo_id, user_id)

    def create_todo(self, user_id: int, todo_data: TodoCreate) -> Todo:
        """Create a new todo for a user"""
        todo = Todo(
            **todo_data.dict(),
            user_id=user_id
        )
        return self.repo.create_todo(todo)

    def update_todo(self, todo_id: int, user_id: int, todo_data: TodoUpdate) -> Todo | None:
        """Update a todo"""
        todo = self.repo.get_todo_by_id(todo_id, user_id)
        if not todo:
            return None
        
        update_data = todo_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(todo, field, value)
        
        return self.repo.update_todo(todo)

    def delete_todo(self, todo_id: int, user_id: int) -> bool:
        """Delete a todo"""
        return self.repo.delete_todo(todo_id, user_id)

    def toggle_todo(self, todo_id: int, user_id: int) -> Todo | None:
        """Toggle the completed status of a todo"""
        todo = self.repo.get_todo_by_id(todo_id, user_id)
        if not todo:
            return None
        
        todo.completed = not todo.completed
        return self.repo.update_todo(todo)
