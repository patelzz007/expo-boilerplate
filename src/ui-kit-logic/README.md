# src/ui-kit-logic (`@/ui-kit-logic`)

The starter kit's `@workspace/ui-kit-logic`: the rules the UI kit (`src/ui`) keeps for its data components,
plain TypeScript with no React or React Native.

| Folder | What it holds |
| --- | --- |
| `gantt/` | Ranges, the time axis, rows and lanes, bars, baselines, dependencies, recurrence, the Gantt's copy |
| `event-calendar/` | View ranges, occurrences and recurrence, packing overlapping events, the calendar's copy |
| `filters/` | The query model (rules, groups, operators by value type), drafts, dates, serialisation, copy |
| `data-table/` | Column ids, selection and bulk actions, pagination modes, saved preferences, export text |
| `data-grid/` | The grid's copy and its clipboard text |
| `kanban/` | Moving cards and columns |
| `file-type/` | The file-type table and how a name or MIME type resolves to one |

It depends on `@/shared` (runtime narrowing, message formatting, units of time) and on `date-fns`.

**Why it is not in `src/shared`:** every screen imports `@/shared` through its one barrel, and the bundler keeps
every module a barrel reaches. With these rules in it, every build carried them and `date-fns` (about 290 KiB)
whether it drew a Gantt chart or not. Here, only the kit components built on them (used by the showcase,
which release builds leave out) bring them in.

Import from the entry point only: `import { createFilterQuery } from "@/ui-kit-logic";`.
