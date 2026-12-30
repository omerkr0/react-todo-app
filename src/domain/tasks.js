export const PRIORITIES = ['low', 'medium', 'high']
export const STATUSES = ['todo', 'doing', 'done']
export const STORAGE_KEY = 'taskflow.workspace.v1'
const priorityRank = { high: 0, medium: 1, low: 2 }

// Construct local calendar date keys, not UTC timestamps, for date-only deadlines.
export function dateKey(date = new Date()) {
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function validDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  return year >= 1000 && dateKey(date) === value
}

export function formatDeadline(key, locale = 'en-US') {
  const [year, month, day] = key.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(year, month - 1, day))
}

export function deadlineState(task, today) {
  if (!task.dueDate || task.status === 'done') return 'none'
  if (task.dueDate < today) return 'overdue'
  return task.dueDate === today ? 'today' : 'upcoming'
}

export function makeTask(values, id, createdAt = new Date().toISOString()) {
  return {
    id,
    text: values.text.trim(),
    project: values.project.trim() || 'Inbox',
    priority: values.priority,
    dueDate: values.dueDate || '',
    notes: (values.notes || '').trim(),
    status: 'todo',
    createdAt,
  }
}

function demoTasks() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return [
    { ...makeTask({ text: 'Plan the next sprint', project: 'Work', priority: 'high', dueDate: dateKey() }, 'sample-1'), status: 'doing' },
    makeTask({ text: 'Review portfolio notes', project: 'Personal', priority: 'medium', dueDate: dateKey(date) }, 'sample-2'),
    { ...makeTask({ text: 'Set up your workspace', project: 'Inbox', priority: 'low', dueDate: '' }, 'sample-3'), status: 'done' },
  ]
}

function isStoredTask(task) {
  return !!task &&
    typeof task.id === 'string' && task.id.length > 0 &&
    typeof task.text === 'string' && task.text.trim().length > 0 &&
    typeof task.project === 'string' && task.project.trim().length > 0 &&
    PRIORITIES.includes(task.priority) && STATUSES.includes(task.status) &&
    typeof task.dueDate === 'string' && (!task.dueDate || validDateKey(task.dueDate)) &&
    (task.notes === undefined || typeof task.notes === 'string') &&
    typeof task.createdAt === 'string' && !Number.isNaN(Date.parse(task.createdAt))
}

export function readWorkspace(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) return { tasks: demoTasks(), storageError: '' }
    const parsed = JSON.parse(raw)
    if (parsed.version !== 1 || !Array.isArray(parsed.tasks) ||
      !parsed.tasks.every(isStoredTask) || new Set(parsed.tasks.map(t => t.id)).size !== parsed.tasks.length) {
      throw new Error('Invalid workspace')
    }
    return { tasks: parsed.tasks.map(task => ({ ...task, notes: task.notes ?? '' })), storageError: '' }
  } catch {
    // Avoid replacing inaccessible or corrupt stored data with demo content.
    return { tasks: demoTasks(), storageError: 'storageReadError' }
  }
}

export function writeWorkspace(storage, tasks) {
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks }))
}

export function dueWithinWeek(task, today) {
  if (!task.dueDate || task.status === 'done' || task.dueDate < today) return false
  const [year, month, day] = today.split('-').map(Number)
  const end = new Date(year, month - 1, day + 6)
  return task.dueDate <= dateKey(end)
}

export function getStats(tasks, today) {
  const done = tasks.filter(t => t.status === 'done').length
  const doing = tasks.filter(t => t.status === 'doing').length
  return {
    total: tasks.length,
    done,
    doing,
    active: tasks.length - done,
    overdue: tasks.filter(t => deadlineState(t, today) === 'overdue').length,
    today: tasks.filter(t => deadlineState(t, today) === 'today').length,
    week: tasks.filter(t => dueWithinWeek(t, today)).length,
    progress: tasks.length ? Math.round(done * 100 / tasks.length) : 0,
  }
}

export function getProjects(tasks) {
  const projects = new Map()
  tasks.forEach(task => {
    const old = projects.get(task.project) || { name: task.project, active: 0, total: 0 }
    projects.set(task.project, { ...old, total: old.total + 1, active: old.active + (task.status !== 'done' ? 1 : 0) })
  })
  return [...projects.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function selectTasks(tasks, { query = '', status = 'all', project = '', priority = 'all', sort = 'due' }, today, options = {}) {
  const locale = options.locale || 'en-US'
  const lowercase = value => value.toLocaleLowerCase(locale)
  const term = lowercase(query.trim())
  const filtered = tasks.filter(task =>
    (!term || [task.text, task.project, task.notes || '', ...(options.labels?.(task) || [])].some(value => lowercase(value).includes(term))) &&
    (!project || task.project === project) &&
    (priority === 'all' || task.priority === priority) &&
    (status === 'all' || (status === 'active' ? task.status !== 'done' : status === 'week' ? dueWithinWeek(task, today) : status === 'today' || status === 'overdue' ? deadlineState(task, today) === status : task.status === status))
  )
  return filtered.sort((a, b) => {
    if (sort === 'recent') return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)
    if (sort === 'priority') {
      const difference = priorityRank[a.priority] - priorityRank[b.priority]
      if (difference) return difference
    }
    const due = (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')
    return due || priorityRank[a.priority] - priorityRank[b.priority] || b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)
  })
}

export function taskReducer(state, action) {
  const { tasks } = state
  switch (action.type) {
    case 'add':
      return { tasks: [...tasks, action.task], undo: null }
    case 'edit':
      if (!tasks.some(t => t.id === action.id)) return state
      return { tasks: tasks.map(t => t.id === action.id ? { ...t, ...action.values } : t), undo: null }
    case 'status':
      if (!STATUSES.includes(action.status) || !tasks.some(t => t.id === action.id && t.status !== action.status)) return state
      return { tasks: tasks.map(t => t.id === action.id ? { ...t, status: action.status } : t), undo: null }
    case 'remove':
      if (!tasks.some(t => t.id === action.id)) return state
      return { tasks: tasks.filter(t => t.id !== action.id), undo: { tasks, message: 'taskDeleted' } }
    case 'clearDone':
      if (!tasks.some(t => t.status === 'done')) return state
      return { tasks: tasks.filter(t => t.status !== 'done'), undo: { tasks, message: 'tasksCleared' } }
    case 'finishVisible': {
      const ids = new Set(action.ids)
      if (!tasks.some(t => ids.has(t.id) && t.status !== 'done')) return state
      return { tasks: tasks.map(t => ids.has(t.id) ? { ...t, status: 'done' } : t), undo: { tasks, message: 'tasksCompleted' } }
    }
    case 'undo':
      return state.undo ? { tasks: state.undo.tasks, undo: null } : state
    default:
      return state
  }
}
