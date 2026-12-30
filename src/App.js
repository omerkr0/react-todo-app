import React, { useState } from 'react'
import Content from './components/Content'
import Footer from './components/Footer'
import Header from './components/Header'
import { TodoProvider, useTodo } from './contexts/TodoContext'
import { getProjects, getStats } from './domain/tasks'
import { LanguageProvider, LanguageSwitcher, useLanguage } from './i18n/LanguageContext'
import { projectLabel } from './i18n/messages'
import './index.css'

function Sidebar() {
  const { todos, today, filters, resetFilters, setFilter } = useTodo()
  const { t, number } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const stats = getStats(todos, today)
  const projects = getProjects(todos)
  const quickViews = [
    ['all', 'allTasks', stats.total],
    ['today', 'today', stats.today],
    ['week', 'week', stats.week],
    ['overdue', 'overdue', stats.overdue],
    ['doing', 'inProgress', stats.doing],
    ['done', 'completed', stats.done],
  ]
  function focusStatus(status) {
    resetFilters()
    setFilter('status', status)
    setMenuOpen(false)
  }
  function focusProject(project) {
    resetFilters()
    setFilter('project', project)
    setMenuOpen(false)
  }
  return <aside className="sidebar">
    <div className="sidebar-top">
      <div className="brand"><div className="brand-icon" aria-hidden="true">✓</div><div><strong>taskflow</strong><small>{t('brandSubtitle')}</small></div></div>
      <LanguageSwitcher />
      <button className="mobile-menu-button" type="button" aria-label={t('menu')} aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(previous => !previous)}>{menuOpen ? '×' : '☰'}</button>
    </div>
    <nav id="workspace-nav" aria-label={t('workspaceViews')} className={menuOpen ? 'menu-open' : ''}>
      <h2>{t('workspace')}</h2>
      <div className="nav-group">
        {quickViews.map(([status, label, count]) => <button key={status} type="button" aria-pressed={!filters.project && filters.status === status} onClick={() => focusStatus(status)}>{t(label)}<span>{number(count)}</span></button>)}
      </div>
      <h2>{t('projects')}</h2>
      <div className="nav-group projects-nav">
        {projects.map(project => <button type="button" key={project.name} aria-pressed={filters.project === project.name} onClick={() => focusProject(project.name)}>
          <span className="project-name"><i aria-hidden="true" />{projectLabel(project.name, t, todos)}</span><span>{number(project.active)}</span>
        </button>)}
        {!projects.length && <p className="sidebar-hint">{t('sidebarHint')}</p>}
      </div>
    </nav>
    <div className="sidebar-note"><strong>{t('localWorkspace')}</strong><p>{t('localDescription')}</p></div>
  </aside>
}

function App() {
  return <LanguageProvider><TodoProvider>
    <div className="app-shell">
      <Sidebar />
      <main className="workspace">
        <Header />
        <Content />
        <Footer />
      </main>
    </div>
  </TodoProvider></LanguageProvider>
}
export default App
