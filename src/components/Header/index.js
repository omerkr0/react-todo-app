import React from 'react'
import { useTodo } from '../../contexts/TodoContext'
import { getStats, formatDeadline } from '../../domain/tasks'
import { useLanguage } from '../../i18n/LanguageContext'
import TaskForm from './NewTodoForm'

function Header() {
  const { todos, today, storageError, resetFilters, setFilter } = useTodo()
  const { t, locale, number, percent } = useLanguage()
  const stats = getStats(todos, today)
  const activeFilter = status => {
    resetFilters()
    setFilter('status', status)
    document.getElementById('tasks-heading')?.scrollIntoView?.({ block: 'nearest' })
  }
  return <>
    <header className="page-header">
      <div>
        <div className="eyebrow">{t('eyebrow')}</div>
        <h1>{t('headline')}<span>.</span></h1>
        <p>{t('intro')}</p>
      </div>
      <div className="date-chip"><span aria-hidden="true">◷</span> {formatDeadline(today, locale)}</div>
    </header>
    {storageError && <p className="storage-warning" role="alert">{t(storageError)}</p>}
    <section aria-label={t('overview')} className="stats-grid">
      <button type="button" className="stat-card stat-action" onClick={() => activeFilter('active')}><span>{t('activeTasks')}</span><strong>{number(stats.active)}</strong><small>{t('ongoingCount', { count: number(stats.doing) })}</small></button>
      <button type="button" className="stat-card stat-action" onClick={() => activeFilter('today')}><span>{t('dueToday')}</span><strong>{number(stats.today)}</strong><small>{t('upcomingFocus')}</small></button>
      <button type="button" className="stat-card stat-action" onClick={() => activeFilter('overdue')}><span>{t('overdue')}</span><strong className={stats.overdue ? 'attention' : ''}>{number(stats.overdue)}</strong><small>{t('needsAttention')}</small></button>
      <button type="button" className="stat-card stat-action progress-card" onClick={() => activeFilter('done')}><span>{t('completed')}</span><strong>{percent(stats.progress)}</strong>
        <progress max="100" value={stats.progress} aria-label={t('completionProgress')}/>
        <small>{t('completedCount', { done: number(stats.done), total: number(stats.total) })}</small>
      </button>
    </section>
    <button type="button" className="week-strip" onClick={() => activeFilter('week')}>
      <span className="week-icon" aria-hidden="true">◷</span><span><strong>{t('dueWeek')}</strong><small>{t('weekHint')}</small></span>
      <span className="week-count">{number(stats.week)}</span><span className="week-arrow" aria-hidden="true">→</span>
    </button>
    <section aria-labelledby="add-heading" className="panel composer">
      <div className="section-heading"><div><h2 id="add-heading">{t('quickAdd')}</h2><p>{t('quickAddText')}</p></div></div>
      <TaskForm />
    </section>
  </>
}
export default Header
