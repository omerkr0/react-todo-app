import React from 'react'
import ContentFooter from '../ContentFooter'
import List from './List'
import { useTodo } from '../../contexts/TodoContext'
import { selectTasks, PRIORITIES } from '../../domain/tasks'
import { useLanguage } from '../../i18n/LanguageContext'
import { priorityKeys, projectLabel, taskLabel } from '../../i18n/messages'

const statusOptions = [['all', 'allStatuses'], ['active', 'active'], ['todo', 'statusTodo'], ['doing', 'statusDoing'], ['done', 'statusDone'], ['today', 'dueToday'], ['week', 'week'], ['overdue', 'overdue']]

function Content() {
  const { todos, filters, today, setFilter, resetFilters, view, setView } = useTodo()
  const { t, locale } = useLanguage()
  const visible = selectTasks(todos, filters, today, { locale, labels: task => [taskLabel(task, t), projectLabel(task.project, t, todos)] })
  const change = key => event => setFilter(key, event.target.value)
  return (
    <section className="panel tasks-panel" aria-labelledby="tasks-heading">
      <div className="section-heading">
        <div><h2 id="tasks-heading">{filters.project ? projectLabel(filters.project, t, todos) : t('allTasks')}</h2><p>{t(view === 'board' ? 'boardHelp' : 'listHelp')}</p></div>
        <div className="view-toggle" role="group" aria-label={t('taskView')}>
          <button aria-pressed={view === 'list'} onClick={() => setView('list')}>{t('list')}</button>
          <button aria-pressed={view === 'board'} onClick={() => setView('board')}>{t('board')}</button>
        </div>
      </div>
      <div className="filter-grid">
        <label>{t('searchTasks')}<input type="search" value={filters.query} onChange={change('query')} placeholder={t('searchPlaceholder')} /></label>
        <label>{t('status')}<select value={filters.status} onChange={change('status')}>{statusOptions.map(([value, label]) => <option value={value} key={value}>{t(label)}</option>)}</select></label>
        <label>{t('priorityFilter')}<select value={filters.priority} onChange={change('priority')}><option value="all">{t('anyPriority')}</option>{PRIORITIES.map(p => <option value={p} key={p}>{t(priorityKeys[p])}</option>)}</select></label>
        <label>{t('sortBy')}<select value={filters.sort} onChange={change('sort')}><option value="due">{t('deadlineFirst')}</option><option value="priority">{t('priorityFirst')}</option><option value="recent">{t('newestFirst')}</option></select></label>
        <button className="clear-filters" onClick={resetFilters}>{t('reset')}</button>
      </div>
      <List tasks={visible} />
      <ContentFooter visible={visible} />
    </section>
  )
}
export default Content
