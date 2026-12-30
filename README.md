# Taskflow — Task Management Workspace

An evolved version of my original React Todo app. Taskflow is a local-first, responsive productivity application for capturing, planning, and tracking work across projects.

## Features

- Create, edit, complete and delete tasks with named projects, three priorities, optional deadlines and task notes.
- List and Kanban-style board views with drag-and-drop status movement on desktop and an accessible status menu on all devices (To do, In progress, Done).
- Combine task/project/notes search, project, status and priority filters; sort by deadline, priority or creation date.
- Interactive dashboard showing active tasks, in-progress work, due-today tasks, tasks due within the next seven days, overdue tasks, and overall completion.
- Project navigation and counts; create projects simply by naming one in the task form.
- Bulk-complete the currently displayed tasks or clear completed tasks, with one-step undo for deletion and bulk actions.
- Versioned browser storage with read-error protection; invalid/unavailable data does not silently overwrite saved content.
- Complete English/Turkish interface with a persistent language selector, localized dates, form validation, accessibility labels, dashboard counts and example display. User-authored text and stored task identities remain unchanged. Existing v1 stored tasks without notes are migrated safely.
- Compact mobile navigation, responsive layout, keyboard-accessible form controls, labeled buttons, visible focus indicators, validation messages and empty states.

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

The test suite covers filtering/sorting, local calendar deadlines, immutable state transitions, storage validation, v1 migration and recovery, language persistence, Turkish/English translations and end-to-end component interactions.

The [original deployed version](https://todo-app-react-practicum.netlify.app/) predates these changes.

## Türkçe

Taskflow; görevlerini projelere göre düzenleyebileceğin, öncelik ve son tarih belirleyebileceğin, not ekleyebileceğin ve görev durumlarını liste veya pano üzerinden takip edebileceğin bir React uygulamasıdır. Masaüstünde görevleri sütunlar arasında sürükle-bırak yöntemiyle taşıyabilir, tüm cihazlarda durum menüsünü kullanabilirsin. EN/TR seçimi kaydedilir; kullanıcı tarafından girilen metinler otomatik çevrilmez. Veriler yalnızca kullanılan tarayıcıda saklanır.

Kurulum: `npm ci`, çalıştırma: `npm start`, test: `CI=true npm test -- --watchAll=false --runInBand`, derleme: `npm run build`.
