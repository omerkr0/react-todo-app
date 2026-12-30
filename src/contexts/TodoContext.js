import React, { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { dateKey, makeTask, readWorkspace, taskReducer, writeWorkspace } from '../domain/tasks'

const TodoContext = createContext()

function initialize() {
  try {
    return readWorkspace(window.localStorage)
  } catch {
    return readWorkspace(null)
  }
}

export const TodoProvider = ({ children }) => {
  const [initial] = useState(initialize)
  const [state, dispatch] = useReducer(taskReducer, { tasks: initial.tasks, undo: null })
  const [storageError, setStorageError] = useState(initial.storageError)
  const [today, setToday] = useState(dateKey)
  const [filters, setFilters] = useState({ query: '', status: 'all', project: '', priority: 'all', sort: 'due' })
  const [view, setView] = useState('list')

  useEffect(() => {
    if (initial.storageError) return
    try {
      writeWorkspace(window.localStorage, state.tasks)
      setStorageError('')
    } catch {
      setStorageError('Could not save changes to browser storage. Your session is still usable.')
    }
  }, [state.tasks, initial.storageError])

  useEffect(() => {
    const timer = setInterval(() => setToday(dateKey()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const setFilter = (key, value) => setFilters(previous => ({ ...previous, [key]: value }))
  const resetFilters = () => setFilters({ query: '', status: 'all', project: '', priority: 'all', sort: 'due' })
  const addTodo = values => {
    dispatch({ type: 'add', task: makeTask(values, uuidv4()) })
    // Ensure the just-created item can be found even from a restrictive view.
    setFilters(previous => ({ ...previous, query: '', status: 'all', project: '', priority: 'all' }))
  }
  const editTodo = (id, values) => {
    dispatch({ type: 'edit', id, values: { text: values.text.trim(), project: values.project.trim() || 'Inbox', priority: values.priority, dueDate: values.dueDate || '' } })
  }
  const changeStatus = (id, status) => dispatch({ type: 'status', id, status })
  const destroyTodo = id => dispatch({ type: 'remove', id })
  const clearDone = () => dispatch({ type: 'clearDone' })
  const finishVisible = ids => dispatch({ type: 'finishVisible', ids })
  const undo = () => dispatch({ type: 'undo' })

  return <TodoContext.Provider value={{
    todos: state.tasks, undoMessage: state.undo?.message, storageError, today, filters, view,
    setView, setFilter, resetFilters, addTodo, editTodo, changeStatus, destroyTodo, clearDone, finishVisible, undo,
  }}>{children}</TodoContext.Provider>
}

export const useTodo = () => {
  const context = useContext(TodoContext)
  if (!context) throw new Error('useTodo must be called inside TodoProvider')
  return context
}
