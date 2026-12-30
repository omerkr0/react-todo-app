# Taskflow — Task Management Workspace

An evolved version of my original React Todo app. Taskflow is a local-first, responsive productivity application for capturing, planning, and tracking work across projects.

## Features

- Create, edit, complete and delete tasks with named projects, three priorities, and optional deadlines.
- List and Kanban-style board views with explicit status controls (To do, In progress, Done).
- Combine text search, project, status and priority filters; sort by deadline, priority or creation date.
- Dashboard showing active tasks, in-progress work, due-today tasks, overdue tasks, and overall completion.
- Project navigation and counts; create projects simply by naming one in the task form.
- Bulk-complete the currently displayed tasks or clear completed tasks, with one-step undo for deletion and bulk actions.
- Versioned browser storage with read-error protection; invalid/unavailable data does not silently overwrite saved content.
- Responsive layout, keyboard-accessible form controls, labeled buttons, visible focus indicators, validation messages and empty states.

## Stack

React 18 · Context API · useReducer · Formik · Yup · UUID · CSS · Jest · React Testing Library

The original stack is preserved. The task rules and storage schema live in `src/domain/tasks.js` independently of the UI, and Context coordinates state changes, calendar updates, and storage.

## Run locally

```sh
npm ci
npm start
```

Open http://localhost:3000. A fresh browser begins with three example tasks. All task data remains in the current browser; this version does **not** provide a backend, cross-device sync, multi-user accounts, notifications, or offline caching. Clearing browser data removes saved tasks.

## Tests and build

```sh
CI=true npm test -- --watchAll=false --runInBand
npm run build
```

The test suite covers filtering/sorting, calendar deadlines, immutable state transitions, storage validation and recovery, and end-to-end component interactions.

The [original deployed version](https://todo-app-react-practicum.netlify.app/) predates these changes.
