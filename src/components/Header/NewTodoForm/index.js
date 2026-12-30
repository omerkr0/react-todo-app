import React, { useId } from 'react'
import { Formik, Field, Form, ErrorMessage } from 'formik'
import validations from './validations'
import { useTodo } from '../../../contexts/TodoContext'
import { getProjects, PRIORITIES, PRIORITY_LABELS } from '../../../domain/tasks'

const emptyValues = { text: '', project: '', priority: 'medium', dueDate: '' }

function TaskForm({ task, onCancel }) {
  const { addTodo, editTodo, todos } = useTodo()
  const prefix = useId()
  const projects = getProjects(todos)
  const initialValues = task
    ? { text: task.text, project: task.project, priority: task.priority, dueDate: task.dueDate }
    : emptyValues
  const fields = [
    { name: 'text', label: 'Task name', placeholder: 'e.g. Review project proposal' },
    { name: 'project', label: 'Project', placeholder: 'Inbox', list: `${prefix}-projects` },
    { name: 'priority', label: 'Priority', as: 'select' },
    { name: 'dueDate', label: 'Deadline (optional)', type: 'date' },
  ]
  return (
    <Formik initialValues={initialValues} validationSchema={validations} onSubmit={(values, bag) => {
      if (task) {
        editTodo(task.id, values)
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
                <label htmlFor={id}>{label}</label>
                <Field id={id} name={name} {...props}
                  aria-invalid={malformed}
                  aria-describedby={malformed ? `${id}-error` : undefined}>
                  {name === 'priority' ? PRIORITIES.map(p => <option value={p} key={p}>{PRIORITY_LABELS[p]}</option>) : undefined}
                </Field>
                <div id={`${id}-error`} className="field-error"><ErrorMessage name={name} /></div>
              </div>
            })}
          </div>
          <datalist id={`${prefix}-projects`}>
            {projects.map(project => <option key={project.name} value={project.name} />)}
          </datalist>
          <div className="form-buttons">
            {task && <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>}
            <button className="button button-primary" type="submit" disabled={isSubmitting}>
              {task ? 'Save changes' : '+ Add task'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
export default TaskForm
