import * as Yup from 'yup'
import { PRIORITIES, validDateKey } from '../../../domain/tasks'

const validations = Yup.object().shape({
  text: Yup.string().trim().required('taskRequired').max(120, 'taskTooLong'),
  project: Yup.string().trim().max(35, 'projectTooLong'),
  priority: Yup.string().oneOf(PRIORITIES, 'priorityInvalid').required('priorityInvalid'),
  dueDate: Yup.string().test('date', 'validDate', value => !value || validDateKey(value)),
  notes: Yup.string().trim().max(500, 'notesTooLong'),
})

export default validations
