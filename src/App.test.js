import React from 'react'
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import App from './App'
import { STORAGE_KEY } from './domain/tasks'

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
