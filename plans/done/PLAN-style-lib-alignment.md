# PLAN: align app styles with @sito/ui

Status: **done** (2026-12-18, PR #71): @sito/ui 0.14.1, remove items use `color="error"`, dead `.button-loading` rules gone; TextInput kept (lib has no input tokens, commented).

Rule: use lib props, variants and tokens first (`size`, `color`, `variant`, `--sito-ui-*`); override lib classes only for documented workarounds (comment + issue link); no `!` fights. If the lib cannot express it, open a lib change instead of patching.

Lib changes proposed from wallet (see wallet `plans/PLAN-style-lib-alignment.md`):

- @sito/ui Button/IconButton: vars for font weight (`--sito-ui-button-font-weight`) and shadow (`--sito-ui-button-shadow`), plus a documented hover-background var, so `!shadow-*` / `hover:!bg-*` go away.
- @sito/ui text-variant colours: per-`color` text token for text buttons (`--color-primary` is too dark on dark surfaces).
- @sito/ui ContextMenuItem: `color="error"` should cover icon (`__leading`), hover and focus-visible so apps need no overrides.

Checklist (candidates found by grep):

- [x] src/features/notes/components/NoteContextMenu/styles.css:4-10 and NoteHeader/styles.css:9-15: `.sito-ui-context-menu__item` remove-item colour overrides; try `ContextMenuItem color="error"` (@sito/ui >= 0.12) and delete both files' rules.
- [x] src/shared/components/molecules/TextInput/styles.css: own `.text-input*` set; compare with the lib input tokens and reuse them.
- [x] package.json: @sito/ui 0.11.0; upgrade first (0.13 radius tokens, 0.14 tooltip/dialog stacking).
- [x] Remove any global rule on `.button`/`.icon-button` that sets padding, radius, gap, colour or transition.
- [x] grep `src/**/*.tsx` for `!`-prefixed Tailwind utilities on lib components (none found now).
- [x] Verify light and dark in the browser after each change; comment every override that stays.
