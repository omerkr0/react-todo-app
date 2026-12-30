import { dateKey, dueWithinWeek, validDateKey, deadlineState, getProjects, getStats, makeTask, readWorkspace, selectTasks, STORAGE_KEY, taskReducer, writeWorkspace } from './tasks'

const first = makeTask({ text: 'Write report', project: 'Work', priority: 'high', dueDate: '2026-12-30' }, 'a', '2026-12-27T09:00:00Z')
const second = { ...makeTask({ text: 'Review report', project: 'Work', priority: 'low', dueDate: '2026-12-29' }, 'b', '2026-12-28T09:00:00Z'), status: 'doing' }
const done = { ...makeTask({ text: 'Gym', project: 'Personal', priority: 'medium', dueDate: '2026-12-28' }, 'c', '2026-12-29T09:00:00Z'), status: 'done' }
const tasks = [first, second, done]
const today = '2026-12-30'

test('date-only deadlines validate real calendar days and local date keys', () => {
  expect(dateKey(new Date(2026, 11, 30, 23, 50))).toBe(today)
  expect(validDateKey('2024-02-29')).toBe(true)
  expect(validDateKey('2026-02-29')).toBe(false)
  expect(validDateKey('2026-13-01')).toBe(false)
  expect(deadlineState(first, today)).toBe('today')
  expect(deadlineState(second, today)).toBe('overdue')
  expect(deadlineState(done, today)).toBe('none')
})

test('workspace counts completed tasks, active work and dates separately', () => {
  expect(getStats(tasks, today)).toEqual({ total: 3, done: 1, doing: 1, active: 2, overdue: 1, today: 1, week: 1, progress: 33 })
  expect(getStats([], today).progress).toBe(0)
  expect(getProjects(tasks)).toEqual([{ name: 'Personal', active: 0, total: 1 }, { name: 'Work', active: 2, total: 2 }])
})

test('combine query, status, project and priority; sort without mutating source', () => {
  const copy = tasks.slice()
  expect(selectTasks(copy, { query: ' REPORT ', project: 'Work', status: 'active', priority: 'high' }, today)).toEqual([first])
  expect(selectTasks(copy, { status: 'overdue' }, today)).toEqual([second])
  expect(selectTasks(copy, { sort: 'priority' }, today)).toEqual([first, done, second])
  expect(selectTasks(copy, { sort: 'recent' }, today)).toEqual([done, second, first])
  expect(copy).toEqual(tasks)
})

test('task mutations are immutable and unknown ids are harmless', () => {
  const state = { tasks, undo: null }
  expect(taskReducer(state, { type: 'status', id: 'missing', status: 'done' })).toBe(state)
  expect(taskReducer(state, { type: 'remove', id: 'missing' })).toBe(state)
  const changed = taskReducer(state, { type: 'status', id: first.id, status: 'done' })
  expect(changed.tasks[0].status).toBe('done')
  expect(first.status).toBe('todo')
  expect(changed.tasks[1]).toBe(second)
  const edited = taskReducer(changed, { type: 'edit', id: first.id, values: { priority: 'low' } })
  expect(edited.tasks[0].status).toBe('done')
  expect(edited.tasks[0].priority).toBe('low')
})

test('bulk complete works only on displayed IDs and can undo', () => {
  const state = { tasks, undo: null }
  const updated = taskReducer(state, { type: 'finishVisible', ids: [first.id] })
  expect(updated.tasks.map(t => t.status)).toEqual(['done', 'doing', 'done'])
  expect(taskReducer(updated, { type: 'undo' })).toEqual(state)
})

test('delete and clear complete restore exact items; subsequent edits invalidate undo', () => {
  const state = { tasks, undo: null }
  const deleted = taskReducer(state, { type: 'remove', id: first.id })
  expect(deleted.tasks).toEqual([second, done])
  expect(taskReducer(deleted, { type: 'undo' })).toEqual(state)
  const cleared = taskReducer(state, { type: 'clearDone' })
  expect(cleared.tasks).toEqual([first, second])
  expect(taskReducer(cleared, { type: 'undo' })).toEqual(state)
  const edited = taskReducer(cleared, { type: 'edit', id: first.id, values: { text: 'Updated' } })
  expect(edited.undo).toBeNull()
})

test('storage round-trips tasks and a deliberately empty workspace; corrupt data is handled safely', () => {
  let saved = null
  const storage = { getItem: () => saved, setItem: (key, value) => { expect(key).toBe(STORAGE_KEY); saved = value } }
  expect(readWorkspace(storage).tasks).toHaveLength(3)
  writeWorkspace(storage, tasks)
  expect(readWorkspace(storage)).toEqual({ tasks, storageError: '' })
  writeWorkspace(storage, [])
  expect(readWorkspace(storage)).toEqual({ tasks: [], storageError: '' })
  saved = '{invalid'
  expect(readWorkspace(storage).storageError).toBe('storageReadError')
  saved = JSON.stringify({ version: 1, tasks: [first, first] })
  expect(readWorkspace(storage).storageError).not.toBe('')
})

test('seven-day date window includes today and six following calendar days; excludes completed and previous dates', () => {
  expect(dueWithinWeek(first, today)).toBe(true)
  expect(dueWithinWeek({ ...first, dueDate: '2027-01-05' }, today)).toBe(true)
  expect(dueWithinWeek({ ...first, dueDate: '2027-01-06' }, today)).toBe(false)
  expect(dueWithinWeek(second, today)).toBe(false)
  expect(dueWithinWeek(done, today)).toBe(false)
  expect(selectTasks(tasks, { status: 'week' }, today)).toEqual([first])
})

test('legacy saved v1 tasks gain empty notes without losing their original text or ids', () => {
  const legacy = { ...first }
  delete legacy.notes
  const raw = JSON.stringify({ version: 1, tasks: [legacy] })
  const result = readWorkspace({ getItem: () => raw })
  expect(result).toEqual({ tasks: [{ ...legacy, notes: '' }], storageError: '' })
})

test('search includes notes and locale-provided display labels', () => {
  const example = { ...first, notes: 'İstanbul görüşmesi' }
  expect(selectTasks([example], { query: 'istanbul' }, today, { locale: 'tr-TR' })).toEqual([example])
  expect(selectTasks([example], { query: 'görev' }, today, { locale: 'tr-TR', labels: () => ['Örnek görev'] })).toEqual([example])
})
