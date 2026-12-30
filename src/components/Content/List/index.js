import React, { useRef, useState } from 'react'
import { useTodo } from '../../../contexts/TodoContext'
import { STATUSES } from '../../../domain/tasks'
import { useLanguage } from '../../../i18n/LanguageContext'
import { statusKeys } from '../../../i18n/messages'
import Item from './Item'

function List({ tasks }) {
  const { view, resetFilters, changeStatus } = useTodo()
  const { t, number } = useLanguage()
  const draggedId = useRef(null)
  const [dropTarget, setDropTarget] = useState(null)
  const dragHandlers = {
    start: (event, id) => {
      draggedId.current = id
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', id)
    },
    end: () => {
      draggedId.current = null
      setDropTarget(null)
    },
  }
  if (!tasks.length) return <div className="empty-state">
    <span aria-hidden="true">✓</span><h3>{t('noTasks')}</h3>
    <p>{t('emptyDescription')}</p>
    <button className="button button-secondary" onClick={resetFilters}>{t('resetFilters')}</button>
  </div>
  if (view === 'board') return <div className="board">
    {STATUSES.map(status => {
      const column = tasks.filter(task => task.status === status)
      return <section className={`board-column column-${status} ${dropTarget === status ? 'drop-target' : ''}`} aria-label={t(statusKeys[status])} key={status}
        onDragOver={event => {
          if (!draggedId.current) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
          setDropTarget(status)
        }}
        onDragLeave={event => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDropTarget(previous => previous === status ? null : previous)
        }}
        onDrop={event => {
          event.preventDefault()
          if (draggedId.current) changeStatus(draggedId.current, status)
          dragHandlers.end()
        }}>
        <h3><span className="board-dot" aria-hidden="true"/>{t(statusKeys[status])} <span className="board-count">{number(column.length)}</span></h3>
        <ul className="task-list">{column.map(todo => <Item todo={todo} key={todo.id} dragHandlers={dragHandlers} />)}</ul>
        {!column.length && <p className="board-empty">{dropTarget === status ? t('dropHere') : t('boardEmpty')}</p>}
      </section>
    })}
  </div>
  return <ul className="task-list">{tasks.map(todo => <Item todo={todo} key={todo.id} />)}</ul>
}
export default List
