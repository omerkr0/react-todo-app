import React, { useState } from 'react'
import { useTodo } from '../../../contexts/TodoContext'
import { deadlineState, formatDeadline, PRIORITY_LABELS, STATUS_LABELS, STATUSES } from '../../../domain/tasks'
import TaskForm from '../../Header/NewTodoForm'

function Item({ todo }) {
  const { changeStatus, destroyTodo, today } = useTodo()
  const [editing, setEditing] = useState(false)
  const deadline = deadlineState(todo, today)
  return (
    <li className={`task-card ${todo.status === 'done' ? 'completed' : ''}`}>
      {editing ? <TaskForm task={todo} onCancel={() => setEditing(false)} /> :
        <>
          <div className="task-body">
            <label className="check-label">
              <input type="checkbox" checked={todo.status === 'done'} onChange={() => changeStatus(todo.id, todo.status === 'done' ? 'todo' : 'done')} aria-label={`Complete ${todo.text}`} />
              <span className="task-title">{todo.text}</span>
            </label>
            <div className="task-meta">
              <span className="tag project-tag">{todo.project}</span>
              <span className={`tag priority-${todo.priority}`}>{PRIORITY_LABELS[todo.priority]} priority</span>
              {todo.dueDate && <time dateTime={todo.dueDate} className={`deadline ${deadline}`}>
                {deadline === 'overdue' ? 'Overdue · ' : deadline === 'today' ? 'Today · ' : ''}
                {formatDeadline(todo.dueDate)}
              </time>}
            </div>
          </div>
          <div className="task-actions">
            <select aria-label={`Status of ${todo.text}`} value={todo.status} onChange={event => changeStatus(todo.id, event.target.value)}>
              {STATUSES.map(status => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
            </select>
            <button type="button" className="icon-button" aria-label={`Edit ${todo.text}`} onClick={() => setEditing(true)}>Edit</button>
            <button type="button" className="icon-button danger" aria-label={`Delete ${todo.text}`} onClick={() => destroyTodo(todo.id)}>Delete</button>
          </div>
        </>
      }
    </li>
  )
}
export default Item
