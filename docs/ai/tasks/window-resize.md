# Window resize fix

- Owner/coordinator: Codex, 2026-11-15.
- Branch/worktree: `workspace-os`, current repository.
- Base: `5257301c5e9d7ba760cd09ed9fbff4459d3ad68d` with pre-existing uncommitted showcase/window changes (preserved).
- Scope: resize handles and geometry in `src/components/workspace/Window.tsx`.
- Acceptance: right edge works along its full height; resizing keeps the opposite corner fixed; bounds take precedence over minimum size; maximize fills the desktop and restores the previous box.
- Status: complete, uncommitted. Existing Claude handoff is waiting for user review; no active implementation ownership recorded for this fix.
- Evidence: right grip has `h-9` (only titlebar); dock's `max-width` also caps maximized width; clamp currently permits overflow when available space is smaller than minimum.
- Changes: full-height right grip; bake Motion x/y into pinned left/top and reset offsets so Motion's ResizeObserver cannot reproject the window during resizing; rely on pointer up/cancel/lost capture to end resizing; clear and restore max-width; clamp to available space; disable titlebar dragging while maximized.
- Executed evidence: `npx eslint src/components/workspace/Window.tsx` PASS; `npx tsc --noEmit` PASS; `git diff --check` PASS. Native Brave UI at `http://localhost:3000/preview`: reproduced shifted left edge after resizing a dragged window; after fix, right-edge and corner resizing retain the same top-left position, maximize fills the desktop with equal margins, restore returns the previous box.
- Limitations: browser viewport shrink and touch input were not exercised. No production build or deployment performed. `next dev` generated the root `AGENTS.md` automatically; it was not manually edited.
- Exact next step: user visual review; integrate this scoped fix with the existing uncommitted showcase changes when ready.
