import React from 'react'
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import App from './App'
import { STORAGE_KEY } from './domain/tasks'
import { LANGUAGE_KEY } from './i18n/LanguageContext'
import { messages, translator } from './i18n/messages'

beforeEach(() => localStorage.clear())

function quickAdd() {
  return within(screen.getByRole('region', { name: 'Quick add' }))
}

async function addTask(name, project = 'Launch', priority = 'high') {
  const form = quickAdd()
  fireEvent.change(form.getByLabelText('Task name'), { target: { value: name } })
  fireEvent.change(form.getByLabelText('Project'), { target: { value: project } })
  fireEvent.change(form.getByLabelText('Priority'), { target: { value: priority } })
  fireEvent.click(form.getByRole('button', { name: '+ Add task' }))
  await screen.findByRole('checkbox', { name: `Complete ${name}` })
}

test('create, validate, edit and persist a task across remounts', async () => {
  const app = render(<App />)
  fireEvent.click(quickAdd().getByRole('button', { name: '+ Add task' }))
  expect(await quickAdd().findByText('Enter a task name')).toBeVisible()

  await addTask('Ship portfolio')
  expect(screen.getByRole('checkbox', { name: 'Complete Ship portfolio' })).not.toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: 'Edit Ship portfolio' }))
  const editing = within(screen.getByRole('button', { name: 'Save changes' }).closest('form'))
  fireEvent.change(editing.getByLabelText('Task name'), { target: { value: 'Ship portfolio v2' } })
  fireEvent.change(editing.getByLabelText('Deadline (optional)'), { target: { value: '2027-01-15' } })
  fireEvent.click(editing.getByRole('button', { name: 'Save changes' }))
  expect(await screen.findByRole('checkbox', { name: 'Complete Ship portfolio v2' })).toBeVisible()
  expect(screen.getByText('Jan 15, 2027')).toBeVisible()
  app.unmount()
  render(<App />)
  expect(screen.getByRole('checkbox', { name: 'Complete Ship portfolio v2' })).toBeVisible()
  expect(screen.queryByRole('checkbox', { name: 'Complete Ship portfolio' })).not.toBeInTheDocument()
})

test('project and combined search filters, board status movement, and completion', async () => {
  render(<App />)
  await addTask('Refine proposal')
  await addTask('Read notes', 'Study', 'low')
  const navigation = within(screen.getByRole('navigation', { name: 'Workspace views' }))
  fireEvent.click(navigation.getByRole('button', { name: /Launch/ }))
  expect(screen.getByRole('checkbox', { name: 'Complete Refine proposal' })).toBeVisible()
  expect(screen.queryByRole('checkbox', { name: 'Complete Read notes' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Search tasks'), { target: { value: 'xyz' } })
  expect(screen.getByText('No tasks in this view')).toBeVisible()
  fireEvent.change(screen.getByLabelText('Search tasks'), { target: { value: 'refine' } })
  fireEvent.change(screen.getByLabelText('Priority filter'), { target: { value: 'low' } })
  expect(screen.getByText('No tasks in this view')).toBeVisible()
  fireEvent.change(screen.getByLabelText('Priority filter'), { target: { value: 'high' } })
  fireEvent.click(screen.getByRole('button', { name: 'Board' }))
  fireEvent.change(screen.getByLabelText('Status of Refine proposal'), { target: { value: 'doing' } })
  expect(within(screen.getByRole('region', { name: 'In progress' })).getByRole('checkbox', { name: 'Complete Refine proposal' })).toBeVisible()
  fireEvent.click(screen.getByRole('checkbox', { name: 'Complete Refine proposal' }))
  expect(within(screen.getByRole('region', { name: 'Done' })).getByRole('checkbox', { name: 'Complete Refine proposal' })).toBeChecked()
})

test('deleting, undoing and bulk actions update only their stated scope', async () => {
  render(<App />)
  await addTask('Draft release notes')
  fireEvent.click(screen.getByRole('button', { name: 'Delete Draft release notes' }))
  expect(screen.queryByRole('checkbox', { name: 'Complete Draft release notes' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(screen.getByRole('checkbox', { name: 'Complete Draft release notes' })).toBeVisible()
  fireEvent.change(screen.getByLabelText('Search tasks'), { target: { value: 'Draft release' } })
  fireEvent.click(screen.getByRole('button', { name: 'Complete shown' }))
  expect(screen.getByRole('checkbox', { name: 'Complete Draft release notes' })).toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByRole('checkbox', { name: 'Complete Review portfolio notes' })).not.toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: 'Clear all completed' }))
  expect(screen.queryByRole('checkbox', { name: 'Complete Draft release notes' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(screen.getByRole('checkbox', { name: 'Complete Draft release notes' })).toBeChecked()
})

test('bad storage is surfaced and not overwritten by session changes', async () => {
  localStorage.setItem(STORAGE_KEY, 'not-json')
  render(<App />)
  expect(screen.getByRole('alert')).toHaveTextContent('Saved workspace could not be read')
  await addTask('Session only')
  await waitFor(() => expect(localStorage.getItem(STORAGE_KEY)).toBe('not-json'))
})

test('translation catalogs have the same keys and translate dynamic values', () => {
  expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.tr).sort())
  expect(translator('tr')('completedCount', { done: 2, total: 5 })).toBe('5 görevden 2 tanesi')
  expect(translator('en')('completeTask', { task: 'Özel görev' })).toBe('Complete Özel görev')
})

test('changing language updates UI and validation, persists preference, and preserves authored task text and notes', async () => {
  const app = render(<App />)
  fireEvent.click(quickAdd().getByRole('button', { name: '+ Add task' }))
  expect(await quickAdd().findByText('Enter a task name')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Türkçe' }))
  const trForm = within(screen.getByRole('region', { name: 'Hızlı ekle' }))
  expect(trForm.getByText('Bir görev adı gir')).toBeVisible()
  expect(document.documentElement.lang).toBe('tr')
  expect(screen.getByRole('heading', { name: /Odaklanmaya yer aç/ })).toBeVisible()
  expect(screen.getByRole('checkbox', { name: 'Sonraki sprinti planla görevini tamamla' })).toBeVisible()

  fireEvent.change(trForm.getByLabelText('Görev adı'), { target: { value: 'Özel görev' } })
  fireEvent.change(trForm.getByLabelText('Proje'), { target: { value: 'Özel proje' } })
  fireEvent.change(trForm.getByLabelText('Notlar (isteğe bağlı)'), { target: { value: 'Müşteri toplantısı' } })
  fireEvent.change(trForm.getByLabelText('Son tarih (isteğe bağlı)'), { target: { value: '2027-01-15' } })
  fireEvent.click(trForm.getByRole('button', { name: '+ Görev ekle' }))
  expect(await screen.findByRole('checkbox', { name: 'Özel görev görevini tamamla' })).toBeVisible()
  expect(screen.getByText('Müşteri toplantısı')).toBeVisible()
  expect(screen.getByText('15 Oca 2027')).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'English' }))
  expect(screen.getByRole('checkbox', { name: 'Complete Özel görev' })).toBeVisible()
  expect(screen.getByText('Müşteri toplantısı')).toBeVisible()
  expect(screen.getByText('Jan 15, 2027')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Türkçe' }))
  expect(localStorage.getItem(LANGUAGE_KEY)).toBe('tr')
  app.unmount()
  render(<App />)
  expect(document.documentElement.lang).toBe('tr')
  expect(screen.getByRole('checkbox', { name: 'Özel görev görevini tamamla' })).toBeVisible()
  expect(screen.getByText('Müşteri toplantısı')).toBeVisible()
})
