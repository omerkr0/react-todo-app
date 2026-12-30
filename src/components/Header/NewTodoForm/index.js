import React, { useId, useState } from 'react'
import { Formik, Field, Form } from 'formik'
import validations from './validations'
import { useTodo } from '../../../contexts/TodoContext'
import { getProjects, PRIORITIES } from '../../../domain/tasks'
import { useLanguage } from '../../../i18n/LanguageContext'
import { priorityKeys, taskLabel } from '../../../i18n/messages'

const emptyValues = { text: '', project: '', priority: 'medium', dueDate: '', notes: '' }

function TaskForm({ task, onCancel }) {
  const { addTodo, editTodo, todos } = useTodo()
  const { t } = useLanguage()
  const prefix = useId()
  const projects = getProjects(todos)
  const [initialValues] = useState(() => task
    ? { text: taskLabel(task, t), project: task.project, priority: task.priority, dueDate: task.dueDate, notes: task.notes || '' }
    : emptyValues)
  const fields = [
    { name: 'text', label: 'taskName', placeholder: t('taskPlaceholder') },
    { name: 'project', label: 'project', placeholder: t('inbox'), list: `${prefix}-projects` },
    { name: 'priority', label: 'priority', as: 'select' },
    { name: 'dueDate', label: 'deadlineOptional', type: 'date' },
    { name: 'notes', label: 'notesOptional', as: 'textarea', rows: 2, placeholder: t('notesPlaceholder') },
  ]
  return (
    <Formik initialValues={initialValues} validationSchema={validations} onSubmit={(values, bag) => {
      if (task) {
        // Preserve the original data when only editing metadata of an untouched demo.
        const text = values.text === initialValues.text ? task.text : values.text
        editTodo(task.id, { ...values, text })
        onCancel()
      } else {
        addTodo(values)
        bag.resetForm({ values: emptyValues })
      }
      bag.setSubmitting(false)
    }}>
      {({ errors, touched, isSubmitting }) => (
        <Form className={`task-form ${task ? 'edit-form' : ''}`} noValidate>
          <div className="form-fields">
            {fields.map(({ name, label, ...props }) => {
              const id = `${prefix}-${name}`
              const malformed = Boolean(touched[name] && errors[name])
              return <div key={name} className={`form-field field-${name}`}>
                <label htmlFor={id}>{t(label)}</label>
                <Field id={id} name={name} {...props}
                  aria-invalid={malformed}
                  aria-describedby={malformed ? `${id}-error` : undefined}>
                  {name === 'priority' ? PRIORITIES.map(p => <option value={p} key={p}>{t(priorityKeys[p])}</option>) : undefined}
                </Field>
                <div id={`${id}-error`} className="field-error">{malformed ? t(errors[name]) : null}</div>
              </div>
            })}
          </div>
          <datalist id={`${prefix}-projects`}>
            {projects.map(project => <option key={project.name} value={project.name} />)}
          </datalist>
          <div className="form-buttons">
            {task && <button type="button" className="button button-secondary" onClick={onCancel}>{t('cancel')}</button>}
            <button className="button button-primary" type="submit" disabled={isSubmitting}>{t(task ? 'saveChanges' : 'addTask')}</button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
export default TaskForm
