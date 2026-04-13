async function getTodosData() {
    const response = await fetch('/api/todos');
    return response.json();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function createTodoElement(todo) {
    return `
        <div class="list-group-item p-3 mb-2" id="todo-${todo.id}">
            <div class="row align-items-center">
                <div class="col-auto">
                    <input class="form-check-input" type="checkbox" 
                        ${todo.completed ? 'checked' : ''} 
                        onchange="toggleTodo(${todo.id})"
                        id="todo-check-${todo.id}">
                </div>
                <div class="col">
                    <label class="mb-1 ${todo.completed ? 'text-decoration-line-through text-muted' : ''}">
                        <strong>${escapeHtml(todo.title)}</strong>
                    </label>
                    ${todo.description ? `<p class="mb-1 text-muted small">${escapeHtml(todo.description)}</p>` : ''}
                    <small class="text-muted">Created: ${formatDate(todo.created_at)}</small>
                </div>
                <div class="col-auto">
                    <button class="btn btn-sm btn-danger" onclick="deleteTodo(${todo.id})">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function loadTodos(todos) {
    const container = document.querySelector('#todos-container');
    if (todos.length === 0) {
        container.innerHTML = '<div class="alert alert-info">No todos yet. Add one to get started!</div>';
        return;
    }
    
    container.innerHTML = todos.map(todo => createTodoElement(todo)).join('');
}

async function main() {
    const todos = await getTodosData();
    loadTodos(todos);
}

async function addTodo() {
    const title = document.querySelector('#todoTitle').value;
    const description = document.querySelector('#todoDescription').value;
    
    if (!title.trim()) {
        alert('Please enter a title');
        return;
    }
    
    try {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                description: description || null,
                completed: false
            })
        });
        
        if (response.ok) {
            // Clear form
            document.querySelector('#todoTitle').value = '';
            document.querySelector('#todoDescription').value = '';
            
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.querySelector('#addTodoModal'));
            modal.hide();
            
            // Reload todos
            await main();
        } else {
            alert('Failed to add todo');
        }
    } catch (error) {
        console.error('Error adding todo:', error);
        alert('Error adding todo');
    }
}

async function toggleTodo(todoId) {
    try {
        const response = await fetch(`/api/todos/${todoId}/toggle`, {
            method: 'PATCH'
        });
        
        if (response.ok) {
            await main();
        }
    } catch (error) {
        console.error('Error toggling todo:', error);
    }
}

async function deleteTodo(todoId) {
    if (confirm('Are you sure you want to delete this todo?')) {
        try {
            const response = await fetch(`/api/todos/${todoId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                await main();
            } else {
                alert('Failed to delete todo');
            }
        } catch (error) {
            console.error('Error deleting todo:', error);
            alert('Error deleting todo');
        }
    }
}

main();
