# todo-react

Sample todo app built with the React/ReactDOM framework. For the accompanying
documentation, see
Understanding client-side JavaScript frameworks
: React tutorials.

This project was bootstrapped with Create React App.

## Subtask module

Each task card holds a list of subtasks: items with a name and a completion
mark. Items can be added, renamed and deleted. A counter and a percent of
completion are shown above the list. A task cannot be marked as completed
until all of its subtasks are completed; tasks without subtasks behave as
before. Changing the subtasks of one task never affects other tasks.

The module logic lives in `src/utils/subtasks.js` (pure functions, no React
dependency); the UI is in `src/components/SubtaskList.jsx`.

## Getting started

You will need Node.js installed. In the project directory, you can run:

```
npm install
npm run dev
```

More information about the available commands can be found in the Contributing guide.

## Learn More

To learn React, check out the [React documentation](https://react.dev/).

## License

This project is licensed under the LICENSE (Mozilla Public License 2.0).
