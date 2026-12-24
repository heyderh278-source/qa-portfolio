# TaskFlow — Playwright UI tests

TaskFlow is a small local task-list application used to practise browser test automation. It is a standalone HTML page with JavaScript; tasks are kept in memory and reset when the page is reloaded. The tests use Playwright Test and the Page Object Model.

## Features

- Add a task with the button or the Enter key and show a success message.
- Reject empty and whitespace-only task names.
- Trim spaces around a task name.
- Clear the input after adding a task.
- Mark tasks complete, undo completion, and filter all, active, or completed tasks.
- Delete a selected task while keeping other tasks in the list, including duplicate and completed tasks.

## Test coverage

The suite contains 28 tests, run in four browser projects: `chromium`, `msedge`, `firefox`, and `webkit` (112 test runs in total):

| # | Test | What it checks |
|---|------|----------------|
| 1 | `adding a task` | A task is added, the success message is shown, and the list contains the new item. |
| 2 | `cannot add an empty task` | An empty name is rejected and the list stays empty. |
| 3 | `filters` | Completed, active, and all filters show only the correct tasks. |
| 4 | `deleting task` | A task is deleted and the deletion message is shown. |
| 5 | `adding whitespace-only task` | A name made only of spaces is rejected. |
| 6 | `all tasks filter` | The "all" filter shows both completed and active tasks. |
| 7 | `empty field after adding a task` | The input is cleared after a successful add. |
| 8 | `deleting one task, leaving the other` | Only the selected task is removed. |
| 9 | `uncheck task` | Completed tasks are struck through; checkbox state changes correctly and filters update after completion is undone. |
| 10 | `spaces` | Spaces around a task name are trimmed. |
| 11 | `adding a task with enter` | A task can be added by pressing Enter; the success message is shown and the input is cleared. |
| 12 | `pressing enter with empty field` | Pressing Enter on an empty field is rejected; the list stays empty and the validation message is shown. |
| 13 | `pressing enter with spaces` | Pressing Enter on a whitespace-only name is rejected and the validation message is shown. |
| 14 | `deleting completed task from completed filter` | A completed task can be deleted from the completed filter, and the remaining task stays visible under all filters. |
| 15 | `deleting similar tasks` | Only the first of two tasks with the same name is deleted. |
| 16 | `similar tasks` | Two tasks with the same name can be added and are both shown in the list. |
| 17 | `adding a task after validation error` | After a validation error, a valid task is added normally and the input is cleared. |
| 18 | `initial state` | On load, the input is empty, the list has no tasks, the default filter is "all", and no status is shown. |
| 19 | `special symbols` | HTML-like characters are displayed as plain text, the task is added, and the input is cleared. |
| 20 | `completing one of similar tasks` | Completing one of two tasks with the same name affects only one task across all filters. |
| 21 | `long task` | A very long task name is added and displayed correctly, and the input is cleared. |
| 22 | `deleting all tasks and adding a new one` | After all tasks are deleted, a new task can be added and the list updates correctly. |
| 23 | `unchecking one of similar tasks` | Unchecking one of two same-named completed tasks affects only one task across all filters. |
| 24 | `adding a task on narrow viewport` | On a 375x812 viewport, the input, add button, and filter are visible, and a task can be added and seen. |
| 25 | `tasks disappear after reload` | Tasks are kept in memory only and the page resets to its initial state after reload. |
| 26 | `deleting active task from active filter` | An active task can be deleted from the active filter while a completed task remains. |
| 27 | `filter switching keeps task completed` | Switching filters does not lose the completed state of a task. |
| 28 | `empty filters` | Completed, active, and all filters show no items when there are no tasks. |

## Project structure

```text
taskflow/
├── taskflow.html          # TaskFlow application
├── TaskFlowPage.js        # Page Object and page actions
├── taskflow.spec.js       # Playwright tests
├── playwright.config.cjs  # Playwright configuration
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

## Requirements

- Node.js 18 or newer.
- Playwright browsers: Chromium, Firefox, WebKit, and Microsoft Edge (the `msedge` project uses the `msedge` channel).

## Run the tests

Run these commands from the `taskflow` folder:

```powershell
npm install
npx playwright install chromium firefox webkit msedge
npm test
```

To run only one browser project:

```powershell
npx playwright test --project=chromium
npx playwright test --project=msedge
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Useful commands:

```powershell
npm run test:headed   # run with a visible browser
npm run report        # open the HTML report
```

The tests open `taskflow.html` directly from the file system, so no local server is required.
