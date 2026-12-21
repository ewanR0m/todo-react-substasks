# История изменений

Репозиторий: https://github.com/ewantR0m/todo-react-subtasks

Ниже — логические этапы доработки относительно исходного mdn/todo-react.  
Фактическая история коммитов в GitHub может быть свёрнута в один или несколько коммитов при публикации.

## Этап 1. Исходная версия

Скопировано учебное приложение TodoMatic (React + Vite) из mdn/todo-react.  
Сохранены `LICENSE`, структура `src/`, скрипты `package.json`.

## Этап 2. Модуль логики

Добавлены:

- `src/utils/subtasks.js` — чистые функции: normalize, add/rename/delete/toggle subtask, stats, canComplete, isCompletionBlocked, toggleTaskCompleted;
- `src/utils/subtasks.test.js` — 17 автоматических тестов.

Логика не зависит от React и DOM, поэтому тестируется через `node --test`.

## Этап 3. Интерфейс и интеграция

Добавлены / изменены:

- `src/components/SubtaskList.jsx` — список пунктов, форма добавления, прогресс;
- `src/components/Todo.jsx` — встраивание SubtaskList, блокировка чекбокса задачи;
- `src/App.jsx` — обработчики подзадач, нормализация начальных данных;
- `src/index.css` — стили подзадач и индикатора.

Также в репозитории восстановлены недостающие из урезанной выгрузки компоненты `Form.jsx` и `FilterButton.jsx` (стандартные для TodoMatic).

## Этап 4. Документация и сдача

- обновлён `README.md`;
- добавлены `TASK.md`, `BASELINE.md`, `TESTING.md`, `docs/CHANGES.md`;
- отчёт по практике (PDF) прилагается к сдаче / размещается в репозитории по требованию руководителя.
