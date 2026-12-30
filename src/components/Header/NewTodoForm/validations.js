import * as Yup from 'yup'
import { PRIORITIES, validDateKey } from '../../../domain/tasks'

const validations = Yup.object().shape({
  text: Yup.string().trim().required('Enter a task name').max(120, 'Use at most 120 characters'),
  project: Yup.string().trim().max(35, 'Use at most 35 characters'),
  priority: Yup.string().oneOf(PRIORITIES).required(),
  dueDate: Yup.string().test('date', 'Enter a valid date', value => !value || validDateKey(value)),
})

export default validations
