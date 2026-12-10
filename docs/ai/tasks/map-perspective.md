# Map perspective experiment

## Noorderplaats and Blender follow-up

- Owner: Codex, branch `workspace-os`, current worktree, base `1ecd12c` with existing local changes.
- Acceptance: render real Blender models for the harbor containers and AP Noorderplaats, place them on the Antwerp map, and provide a lower bird's-eye angle with a direct top-down comparison.
- Implemented: editable scenes in `assets/blender/antwerp-landmarks.blend`, rebuilt with `blender -b --python-exit-code 1 --python scripts/render-antwerp-landmarks.py` and `cwebp`. The three web assets total about 16 KB. Noorderplaats uses the city site coordinates and the cantilever, entrance stairs and concrete diagonals described by the architects.
- Evidence: targeted ESLint, TypeScript, seven harbor tests, `npm run verify` and `git diff --check` passed. The local harbor response returned four public repositories and eight departures. Impeccable renders confirmed both angles at 1440×900 and 393×852. The native browser interaction check timed out, so the landmark popovers were not manually reverified.

### Campus scale and fixed framing

- Owner: Codex, branch `workspace-os`, current worktree, base `1ecd12c`.
- Acceptance: reduce visible campus artwork while keeping its location and hit area. Remove the pointer-driven movement from the whole map while retaining road and ship animation.
- Evidence: Impeccable captures at 393×852 and 1440×900 show the reduced artwork. Source inspection found no remaining pointer-driven map offsets.

### Historic center framing

- Owner: Codex, branch `workspace-os`, current worktree, base `1ecd12c`.
- Acceptance: move the historic center toward the center of the map view, keep Harbor and Noorderplaats visible, and keep perspective fixed during pointer movement.
- Checks: CSS parsed with PostCSS. `npm run verify` and `git diff --check` passed. Impeccable captures cover the angled view at 393×852 and 1440×900 and the top-down comparison at 1440×900.
- Close-up follow-up: increased the angled map scale from 1.15 to 1.65 on desktop and from 1.08 to 1.52 on narrow screens. Reframed the harbor label away from the mobile edge. The top-down URL provides the wider view. PostCSS, `npm run verify` and `git diff --check` passed.
- Final direction: the user chose the wide overhead view. It is now the default map framing. Both existing direct map URLs open it. Targeted ESLint, TypeScript, PostCSS, `npm run verify` and `git diff --check` passed.

## Previous experiment

- Owner/coordinator: Codex, 2026-11-16; branch/worktree `workspace-os`, base `5257301`. Existing uncommitted work preserved.
- Goal: test a lower, oblique bird’s-eye view of the Antwerp map instead of the flat top-down presentation.
- Scope: one shared perspective plane for map, traffic and landmarks; upright desktop/windows/popovers; a reversible top-down/bird’s-eye control and tilt slider. Existing landmark locations/content/animations retained.
- Acceptance: angled default for review, immediate flat comparison, adjustable 20–60° tilt, ground layers stay aligned, semantic landmark controls still work, experience cards remain upright and reposition with camera changes, no forced camera animation.
- Status: experiment reverted at the user’s explicit request: “wij blijven topdown dat is beter”. Removed perspective wrapper, controls/slider, camera state/styles and popup camera-layout plumbing. Original top-down hierarchy restored; Docker/Git/React landmarks preserved. No commit/push/deployment performed.
- Experiment checks: TypeScript, targeted ESLint, CSS parse and diff check passed. Native browser check timed out twice. Revert checks: TypeScript PASS, targeted ESLint PASS, diff check PASS, no camera-control/plane/view-state references remain in workspace source, `npm run build -- --webpack` PASS (exit0, all 38 static pages). Logs `/tmp/map-topdown-{tsc,eslint,build}.log`.
- Next step: none for this experiment; top-down restored and checked. Native browser validation of the revert was not repeated after the two timeouts.
