# Progress log — row actions with a title, subtitle and coloured tile; tables that span the screen (2026-11-21)

The same change as the starter kit's (`nestjs-nextjs-turborepo-starter-kit`: `packages/ui-native`, `apps/mobile`,
`packages/ui-kit-logic`; its log is `docs/history/PROGRESS-2026-11-19-data-table-unification.md`, row O4). The code
is identical apart from import paths and formatting.

| What | Detail |
| --- | --- |
| Owner's ask | (1) a table narrower than the screen should spread its columns out to fill it; (2) every row-action menu entry needs a title and a subtitle, both required; (3) the entry icons should be colourful, not grey. |
| Shared logic | `src/ui-kit-logic/data-table/row-action-tone.ts`: `DataTableRowActionTone` (`blue`, `violet`, `teal`, `green`, `orange`, `yellow`, `destructive`) and `resolveDataTableRowActionTone` (an entry's own tone, else the next hue in menu order). Test: `__tests__/row-action-tone.test.ts`. |
| `DataTable` (`src/ui/components/data-table.tsx`) | `DataTableAction.description` is required; `tone` replaces `variant` (`tone: "destructive"` for the old `variant: "destructive"`). The ⋯ menu draws each entry's icon on a coloured tile (`bg-tone-*-soft` with an `accent-tone-*` glyph), decorative and hidden from screen readers. Data cells `grow` and the horizontal scroll content is at least as wide as the screen, so the rows span it; utility cells keep their width. |
| `DataGrid` (`src/ui/components/data-grid.tsx`, `src/ui/lib/data-grid.ts`) | `spreadDataGridSpareWidth`: the viewport's spare width is shared among the `meta.autoSize` columns when there are any, else among every unpinned data column, each by its own width. Tests in `src/ui/lib/__tests__/data-grid.test.ts`. |
| Showcase | Examples 3, 10, 14 given subtitles and `tone`; the data-table `docs.md` explains the entries and the width; generated modules regenerated. |
| Tests | `src/ui/components/__tests__/data-table.test.tsx`: the menu entry is read as its title and subtitle, the tiles take their tones, data cells grow and utility cells do not. |
