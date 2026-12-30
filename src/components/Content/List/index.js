import React from 'react'
import { useTodo } from '../../../contexts/TodoContext'
import { STATUSES, STATUS_LABELS } from '../../../domain/tasks'
import Item from './Item'

function List({ tasks }) {
  const { view, resetFilters } = useTodo()
  if (!tasks.length) return <div className="empty-state">
    <span aria-hidden="true">✓</span><h3>No tasks in this view</h3>
    <p>Try clearing the filters or add a new task above.</p>
    <button className="button button-secondary" onClick={resetFilters}>Reset filters</button>
  </div>
  if (view === 'board') return <div className="board">
    {STATUSES.map(status => {
      const column = tasks.filter(task => task.status === status)
      return <section className="board-column" aria-label={STATUS_LABELS[status]} key={status}>
        <h3>{STATUS_LABELS[status]} <span>{column.length}</span></h3>
        <ul className="task-list">{column.map(todo => <Item todo={todo} key={todo.id} />)}</ul>
        {!column.length && <p className="board-empty">No tasks yet</p>}
      </section>
    })}
  </div>
  return <ul className="task-list">{tasks.map(todo => <Item todo={todo} key={todo.id} />)}</ul>
}
export default List
