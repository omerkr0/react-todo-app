import React from 'react'
import Content from './components/Content'
import Footer from './components/Footer'
import Header from './components/Header'
import { TodoProvider, useTodo } from './contexts/TodoContext'
import { getProjects, getStats } from './domain/tasks'
import './index.css'

function Sidebar() {
  const { todos, today, filters, resetFilters, setFilter } = useTodo()
  const stats = getStats(todos, today)
  const projects = getProjects(todos)
  const quickViews = [
    ['all', 'All tasks', stats.total],
    ['today', 'Today', stats.today],
    ['overdue', 'Overdue', stats.overdue],
    ['doing', 'In progress', stats.doing],
    ['done', 'Completed', stats.done],
  ]
  function focusStatus(status) {
    resetFilters()
    setFilter('status', status)
  }
  function focusProject(project) {
    resetFilters()
    setFilter('project', project)
  }
  return <aside className="sidebar">
    <div className="brand"><div className="brand-icon" aria-hidden="true">✓</div><div><strong>taskflow</strong><small>Personal workspace</small></div></div>
    <nav aria-label="Workspace views">
      <h2>WORKSPACE</h2>
      <div className="nav-group">
        {quickViews.map(([status, label, count]) => <button key={status} type="button" aria-pressed={!filters.project && filters.status === status} onClick={() => focusStatus(status)}>{label}<span>{count}</span></button>)}
      </div>
      <h2>PROJECTS</h2>
      <div className="nav-group projects-nav">
        {projects.map(project => <button type="button" key={project.name} aria-pressed={filters.project === project.name} onClick={() => focusProject(project.name)}>
          <span className="project-name"><i aria-hidden="true" />{project.name}</span><span>{project.active}</span>
        </button>)}
        {!projects.length && <p className="sidebar-hint">Create a project by naming it when adding a task.</p>}
      </div>
    </nav>
    <div className="sidebar-note"><strong>Local workspace</strong><p>Tasks are saved on this browser only. No account or server required.</p></div>
  </aside>
}

function App() {
  return <TodoProvider>
    <div className="app-shell">
      <Sidebar />
      <main className="workspace">
        <Header />
        <Content />
        <Footer />
      </main>
    </div>
  </TodoProvider>
}
export default App
