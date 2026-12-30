import React from 'react'
import { useTodo } from '../contexts/TodoContext'

function ContentFooter({ visible }) {
  const { todos, clearDone, finishVisible, undoMessage, undo } = useTodo()
  return <>
    <footer className="list-footer">
      <span aria-live="polite">{visible.length} shown · {todos.filter(task => task.status !== 'done').length} active overall</span>
      <div className="bulk-actions">
        <button className="button button-secondary" onClick={() => finishVisible(visible.map(t => t.id))} disabled={!visible.some(t => t.status !== 'done')}>Complete shown</button>
        <button className="button button-secondary" onClick={clearDone} disabled={!todos.some(t => t.status === 'done')}>Clear all completed</button>
      </div>
    </footer>
    {undoMessage && <div className="undo-bar" role="status"><span>{undoMessage}</span><button className="button button-secondary" onClick={undo}>Undo</button></div>}
  </>
}
export default ContentFooter
