ARCHIVED 2026-12-10: merge done in 9f705c2 (lint, tsc, build passed; only 2 known postcss-selector-parser audit findings).

# Handoff: merge main into workspace-os (2026-12-10)

## Goal
Bring the dependency security fix (PR #53, merge commit 2517f75 on main) into branch `workspace-os`.

## Status
- BLOCKED on the user: `workspace-os` has ~118 uncommitted files, including `package.json` and `package-lock.json`. The merge from main also changes those two files, so git refuses to merge.
- User decision: the user commits their own work first. No WIP commit and no stash by an agent.

## Already done (this session)
- Favicon: `src/app/icon.svg` and `src/app/favicon.ico` committed as 1b552a0 on workspace-os, pushed to origin/workspace-os.
- Perf fixes, still uncommitted in the user's tree:
  - `AntwerpMapSvg.tsx`: `fetchPriority="high"` on the map image.
  - `Solace.tsx:18`: corrected `sizes` value.
  - Measured result: LCP went from 345 ms to 169 ms in dev, and is 115 ms in prod.
- PR #53 (`fix/deps-security`) is merged into main and Dependabot alerts #34 and #35 are fixed. Changes in that PR:
  - cross-spawn 7.1.2
  - eslint 10.16.0 (pulls minimatch 11.0.12)
  - next 16.4.6
- The temporary worktree and the local `fix/deps-security` branch are removed.

## Next step
1. The user commits their work on workspace-os.
2. Run `git fetch origin && git merge origin/main`.
3. On a lockfile conflict, take workspace-os's `package.json` as the base, then re-apply these bumps:
   - eslint `^10.16.0`
   - next `^16.4.6`
4. Run `npm install` to regenerate the lockfile, then run `npm audit fix` without `--force`.
5. Verify with `npm run lint`, `npx tsc --noEmit` and `npm run build`. All three must exit 0 before you commit the merge.
6. Push only when the user asks.

## Known noise
- `npm audit` keeps 2 moderate `postcss-selector-parser` findings (via `@tailwindcss/typography`). The only fix npm offers is a downgrade, so leave them.
- `npm ls` reports eslint 10 as an invalid peer for some eslint-config-next plugins. This was already the case before this work, and lint still passes.
