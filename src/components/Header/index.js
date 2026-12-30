import React from 'react'
import { useTodo } from '../../contexts/TodoContext'
import { getStats, formatDeadline } from '../../domain/tasks'
import TaskForm from './NewTodoForm'

function Header() {
  const { todos, today, storageError } = useTodo()
  const stats = getStats(todos, today)
  return <>
    <header className="page-header">
      <div>
        <div className="eyebrow">YOUR PRODUCTIVITY WORKSPACE</div>
        <h1>Make room for focus<span>.</span></h1>
        <p>Organize your work, track deadlines, and keep every next step visible.</p>
      </div>
      <div className="date-chip"><span aria-hidden="true">◷</span> {formatDeadline(today)}</div>
    </header>
    {storageError && <p className="storage-warning" role="alert">{storageError}</p>}
    <section aria-label="Workspace overview" className="stats-grid">
      <article className="stat-card"><span>Active tasks</span><strong>{stats.active}</strong><small>{stats.doing} in progress</small></article>
      <article className="stat-card"><span>Due today</span><strong>{stats.today}</strong><small>Upcoming focus</small></article>
      <article className="stat-card"><span>Overdue</span><strong className={stats.overdue ? 'attention' : ''}>{stats.overdue}</strong><small>Needs attention</small></article>
      <article className="stat-card progress-card"><span>Completed</span><strong>{stats.progress}%</strong>
        <progress max="100" value={stats.progress} aria-label="Completion progress"/>
        <small>{stats.done} of {stats.total} tasks</small>
      </article>
    </section>
    <section aria-labelledby="add-heading" className="panel composer">
      <div className="section-heading"><div><h2 id="add-heading">Quick add</h2><p>Capture the next action before it slips away.</p></div></div>
      <TaskForm />
    </section>
  </>
}
export default Header
