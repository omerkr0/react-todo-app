import React, { useState } from 'react'
import { useTodo } from '../../../contexts/TodoContext'
import { deadlineState, formatDeadline, STATUSES } from '../../../domain/tasks'
import { useLanguage } from '../../../i18n/LanguageContext'
import { priorityKeys, projectLabel, statusKeys, taskLabel } from '../../../i18n/messages'
import TaskForm from '../../Header/NewTodoForm'

function Item({ todo, dragHandlers }) {
  const { changeStatus, destroyTodo, today, todos } = useTodo()
  const { t, locale } = useLanguage()
  const [editing, setEditing] = useState(false)
  const deadline = deadlineState(todo, today)
  const title = taskLabel(todo, t)
  return (
    <li className={`task-card ${todo.status === 'done' ? 'completed' : ''}`}>
      {editing ? <TaskForm task={todo} onCancel={() => setEditing(false)} /> :
        <>
          <div className="task-body">
            {dragHandlers && <span className="drag-handle" draggable="true" onDragStart={event => dragHandlers.start(event, todo.id)} onDragEnd={dragHandlers.end} title={t('dragTask', { task: title })} aria-hidden="true">⠿</span>}
            <label className="check-label">
              <input type="checkbox" checked={todo.status === 'done'} onChange={() => changeStatus(todo.id, todo.status === 'done' ? 'todo' : 'done')} aria-label={t('completeTask', { task: title })} />
              <span className="task-title">{title}</span>
            </label>
            {todo.notes && <p className="task-notes">{todo.notes}</p>}
            <div className="task-meta">
              <span className="tag project-tag">{projectLabel(todo.project, t, todos)}</span>
              <span className={`tag priority-${todo.priority}`}>{t('priorityLabel', { priority: t(priorityKeys[todo.priority]) })}</span>
              {todo.dueDate && <time dateTime={todo.dueDate} className={`deadline ${deadline}`}>
                {deadline === 'overdue' || deadline === 'today' ? `${t(deadline)} · ` : ''}
                {formatDeadline(todo.dueDate, locale)}
              </time>}
            </div>
          </div>
          <div className="task-actions">
            <select aria-label={t('taskStatus', { task: title })} value={todo.status} onChange={event => changeStatus(todo.id, event.target.value)}>
              {STATUSES.map(status => <option key={status} value={status}>{t(statusKeys[status])}</option>)}
            </select>
            <button type="button" className="icon-button" aria-label={t('editTask', { task: title })} onClick={() => setEditing(true)}>{t('edit')}</button>
            <button type="button" className="icon-button danger" aria-label={t('deleteTask', { task: title })} onClick={() => destroyTodo(todo.id)}>{t('delete')}</button>
          </div>
        </>
      }
    </li>
  )
}
export default Item
