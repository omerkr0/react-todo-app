import React from 'react'
import ContentFooter from '../ContentFooter'
import List from './List'
import { useTodo } from '../../contexts/TodoContext'
import { selectTasks, PRIORITIES, PRIORITY_LABELS } from '../../domain/tasks'

const statusOptions = [['all', 'All statuses'], ['active', 'Active'], ['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done'], ['today', 'Due today'], ['overdue', 'Overdue']]

function Content() {
  const { todos, filters, today, setFilter, resetFilters, view, setView } = useTodo()
  const visible = selectTasks(todos, filters, today)
  const change = key => event => setFilter(key, event.target.value)
  return (
    <section className="panel tasks-panel" aria-labelledby="tasks-heading">
      <div className="section-heading">
        <div><h2 id="tasks-heading">{filters.project || 'All tasks'}</h2><p>Switch between a detailed list and a status board.</p></div>
        <div className="view-toggle" aria-label="Task view">
          <button aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
          <button aria-pressed={view === 'board'} onClick={() => setView('board')}>Board</button>
        </div>
      </div>
      <div className="filter-grid">
        <label>Search tasks<input type="search" value={filters.query} onChange={change('query')} placeholder="Task or project..." /></label>
        <label>Status<select value={filters.status} onChange={change('status')}>{statusOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label>Priority filter<select value={filters.priority} onChange={change('priority')}><option value="all">Any priority</option>{PRIORITIES.map(p => <option value={p} key={p}>{PRIORITY_LABELS[p]}</option>)}</select></label>
        <label>Sort by<select value={filters.sort} onChange={change('sort')}><option value="due">Deadline first</option><option value="priority">Priority first</option><option value="recent">Newest first</option></select></label>
        <button className="clear-filters" onClick={resetFilters}>Reset</button>
      </div>
      <List tasks={visible} />
      <ContentFooter visible={visible} />
    </section>
  )
}
export default Content
