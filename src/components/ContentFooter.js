import React from 'react'
import { useTodo } from '../contexts/TodoContext'
import { useLanguage } from '../i18n/LanguageContext'

function ContentFooter({ visible }) {
  const { todos, clearDone, finishVisible, undoMessage, undo } = useTodo()
  const { t, number } = useLanguage()
  return <>
    <footer className="list-footer">
      <span aria-live="polite">{t('shownCount', { shown: number(visible.length), active: number(todos.filter(task => task.status !== 'done').length) })}</span>
      <div className="bulk-actions">
        <button className="button button-secondary" onClick={() => finishVisible(visible.map(t => t.id))} disabled={!visible.some(t => t.status !== 'done')}>{t('completeShown')}</button>
        <button className="button button-secondary" onClick={clearDone} disabled={!todos.some(t => t.status === 'done')}>{t('clearCompleted')}</button>
      </div>
    </footer>
    {undoMessage && <div className="undo-bar" role="status"><span>{t(undoMessage)}</span><button className="button button-secondary" onClick={undo}>{t('undo')}</button></div>}
  </>
}
export default ContentFooter
