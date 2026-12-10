# Workspace art direction

## Dock and mobile map follow-up

- Owner: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing changes.
- Acceptance: four dock apps, the 3D-printing mention in About, and one map control directly after Selected work and Experience on mobile. Preserve the map control's desktop placement.
- Evidence: targeted ESLint, TypeScript (`tsc --noEmit --incremental false`), `npm run verify`, and `git diff --check` passed. Impeccable captures at 320×700, 393×852 and 1440×900 confirmed placement. Brave confirmed switching back from the map preserves focus on the control. Interactive mobile emulation timed out, so the mobile placement is verified by rendered screenshots.

## Original art direction

- Owner/coordinator: Codex, 2026-11-18; branch workspace-os, current worktree, HEAD 1ecd12c plus preserved uncommitted work.
- User request: previous refinement was too basic; fully rework the visual craft using Impeccable and Emil Kowalski. User explicitly delegates creative execution. Dark Antwerp background is binding.
- Scope: Workspace composition, type, windows, project presentation, navigation, interaction and responsive styles. Preserve all content/evidence, map geometry, desktop behavior and existing five apps. No deployment/commit.
- Acceptance: a materially new and coherent composition; strong typography and actual project imagery; dark city retained; every essential path functional and accessible on mobile; relevant lint/type/build checks and browser verification.
- Grounded candidates, in resonance order: typographic city atlas; darkroom contact sheet; architect's desktop with ivory project folios; transport timetable; photographic exhibition wall; publisher's colophon; gallery installation labels. The user's OS/city commitments constrain all candidates.
- THESIS: A working designer/developer desk over Antwerp, with real work presented as warm ivory project folios.
- OWN-WORLD: dark cartographic ground, condensed Geist/Oswald type pairing, warm paper surfaces, graphite controls and amber navigation focus.
- STORY: identity and working projects share the viewport; visitors can open projects, read technical evidence or explore the city.
- FIRST VIEWPORT: compact masthead; oversized stacked name at left; calm open city center; an ivory Solace folio with its real screenshot at right; floating dock at bottom.
- FORM: candidate 3, seed:61858b69b152ad30. User pinned OS + dark map and delegated creative direction. Catalog: ikebana declined on product clarity, but raises the negative-space discipline; painted multiplane world competitive on depth, translated into existing map/window layers without new paintings; floating pigment declined because it hides project evidence, but raises the material consistency requirement. Code-native implementation reuses real project imagery and map assets.
- Status: implementing. Existing DESIGN.md shown/read earlier in this task; user now explicitly requests replacing the basic result. Refresh documentation to match final work.

## Result and evidence

- Implemented: Oswald/Geist type pairing (served through Next's font pipeline), a compact j/ob masthead, stacked name with a reduced-motion-aware one-time reveal, text navigation and quiet internship status. The dark Antwerp map and its geometry remain unchanged. GitHub activity is expandable.
- Solace: initial ivory folio uses the real desk screenshot, caption, source link and Open project control. The full project retains the existing media player, thumbnails, release notes and grounded text. Mobile shows a directly actionable screenshot in the profile.
- Windows: warm paper background, graphite text/actions, compact chrome, coherent heading styles across Projects/Experience/Contact. Dock is a centered floating five-app control with selected ivory state, open indicators and side tray. Desktop bounds reserve98px; mobile reserves86px+safearea. Mobile pause is44x44.
- Independent source review: workspace_review found media overlay foreground inheritance, insufficient muted text contrast, boot-to-full focus preservation and dock/window bounds overlap. All four corrected. Reviewer rechecked fixes and reported no direct regressions in the bounds/media/pause batch. This was a bounded source review, not a formal whole-surface screenshot review.
- Browser evidence (native Brave): desktop initial composition and 393x852 mobile profile visually inspected. Mobile Experience opened and its paper layout was visually inspected. Contact opened via dock; copy action exercised the manual-copy fallback. Solace Open project converted preview to full content; Maximize changed to Restore. Actual keyboard-only focus retention, drag/resize, reduced-motion setting and 320px physical rendering were not fully exercised; source review checked those relevant implementations/calculations.
- Browser limitation: native screenshot capture later returned blank white frames despite a live AX tree; final return to a fresh initial state could not be visually confirmed. Do not treat the blank captures as visual approval. Valid earlier captures demonstrated the new composition and mobile surfaces; no saved screenshot artifact paths are claimed.
- Checks: targeted workspace/OS-layout ESLint PASS; TypeScript PASS; git diff --check PASS; PostCSS parse PASS after final reduced-motion rule. Production `npm run build -- --webpack` PASS, log `/tmp/workspace-art-direction-build.log`. First sandbox build could not download Oswald, then the network-enabled build paused for the existing Next upgrade reminder; the retry passed. The final extra CSS rule only prevents hover transforms under reduced motion; parser/lint/type/diff checks ran after it.
- Palette spot check: paper ink/muted/copy versus paper, idle paper and chrome ranged4.68:1–11.28:1; muted now#505957. Focus accent is used for UI focus outlines, not small chrome text. This was token math, not a complete composited contrast audit.
- Impeccable: context/new-work/craft-floor consulted; seeded candidate3 with explicit dark-map/OS constraints. Mechanical detector ran once and reported design-system drift against the previous blue-window DESIGN.md (font ramp/colors/radii); DESIGN.md and `.impeccable/design.json` now describe the new implemented system. No claim of a zero-finding detector gate or award certification.
- Skill references: `/Users/jesusobulan/.claude/plugins/marketplaces/impeccable/.agents/skills/impeccable/SKILL.md`, `/Users/jesusobulan/Desktop/personal/ai/emilkowalski/skills/skills/emil-design-eng/SKILL.md`.
- Status: implementation complete, uncommitted; no push/deployment. Local preview on port3001 retained for user review.
- Next: user visual review. Old-site removal/homepage promotion remains a separate authorized scope and has not been performed here.

## Warm titanium palette follow-up

- User approved the recommended Warm titanium proposal after finding ivory too bright. Owner/branch/worktree/scope unchanged; color-only refinement, no layout changes.
- Applied surface#555b5b, titlebar#464d4e, idle#4d5353, primary text#f3efe7, muted#d0d2cc and sand actions#d4c3aa with ink#242b2e. Applied matching colors to the mobile project panel, image action, selected dock state, hover states, borders and scrollbars. Dark map preserved.
- Updated PRODUCT.md, DESIGN.md and .impeccable/design.json to record the approved palette.
- Checks: PostCSS and design JSON parse PASS; git diff --check PASS. Calculated text/background contrast: primary6.04:1, muted4.54:1 on main surface; muted5.66:1 on chrome and5.14:1 on idle; action8.35:1 and hover9.80:1. No build/type rerun needed for CSS/documentation-only changes.
- UI: Solace opens and the application tree updates; window screenshots again returned blank white frames, so full visual palette confirmation was not possible in this follow-up. The initial screenshot confirmed the map remains dark. User was actively inspecting other apps; no further UI navigation performed. No commit/deploy.

## Graphite window palette follow-up

- Owner and coordinator: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing work in progress.
- Goal and acceptance: reduce the visual jump when opening Workshop over the dark desktop. Use the graphite palette and light text on all windows and the mobile Solace card. Keep window focus apparent and text readable.
- Complete: shared graphite surfaces, warm light text, darker inactive chrome and a brighter active border. Updated the palette in the design references. The preview is running on port 3000.
- Checks: `npm run verify` and `git diff --check` passed. PostCSS and design JSON parsed. The lowest calculated window text contrast was 7.45:1. Impeccable reported 50 stylesheet advisories, none for the new palette values. Impeccable's mobile capture confirmed the Solace caption at 393 px wide. Brave confirmed Workshop over inactive windows and visible keyboard focus in Projects. Emil Kowalski's review checked the hover colors and active-window change. Hover contrast was calculated from CSS.
- Next step: review the live palette in Workshop. No commit or deployment.

## Duplicate links follow-up

- Owner and coordinator: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing work in progress.
- Complete: removed the three desktop shortcuts beside the dock. Kept the GitHub profile link in the activity disclosure, LinkedIn in Contact, and the Solace repository in the full Solace window. Projects opens that window. The desktop folio has one Open project button. Contact uses its visible address as the mail link and keeps Copy email.
- Checks: targeted ESLint, TypeScript, `npm run verify`, five GitHub tests and `git diff --check` passed. Impeccable found 50 stylesheet advisories and no higher-severity findings. Desktop and mobile captures were inspected. Brave verified Projects to Solace, the loaded GitHub disclosure, successful email copying and keyboard focus on the `mailto:` link. A render check verified one GitHub profile link with loading, empty and populated data. No external mail app launched.
- Next step: review the refreshed `/preview`. No commit or deployment.

## Antwerp GitHub network follow-up

- Owner and coordinator: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing work in progress.
- Complete: the Antwerp road network now shows one building per owned public non-fork repository and one dot per unique recent public commit, up to 100. The harbor stays static. Explore my city opens an unobstructed map. The five technology areas and source links live in Experience. On GitHub summarizes the public data and retains the most recent non-portfolio project commit in the sample.
- Privacy: the GitHub city API uses anonymous requests and verifies current public repository membership before it returns any commit. The old contribution API returns HTTP 410 with an empty payload. The new API returned four public repositories and 100 unique matching commits locally.
- Checks: targeted ESLint, TypeScript, `npm run verify`, 12 GitHub and harbor tests, and `git diff --check` passed. Impeccable reported 50 advisories and no higher-severity findings. In Brave, verified desktop map focus and return via Enter, the GitHub summary, Docker links under Experience, and the full map in iPhone 16 emulation at 393 × 852. The map has no movement or transitions. No physical-device or separate OS reduced-motion test was performed.
- Next step: review the local `/preview`. No commit or deployment.

## Restore the previous Antwerp map

- Owner and coordinator: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing work in progress.
- The user preferred the previous map. Restored the original Antwerp colors, traffic, five interactive landmarks, and links from About and Experience. Removed the experimental network overlay and its API. The darker windows and link cleanup remain. On GitHub uses the existing public commit feed, and the old profile calendar stays disabled for privacy.
- Verified desktop and mobile layouts with Impeccable and exercised the harbor landmark in Brave with the Emil Kowalski interaction review. Targeted ESLint, TypeScript, `npm run verify`, nine tests and `git diff --check` passed. No commit or deployment.

## Harbor and AP landmarks

- Owner and coordinator: Codex. Branch `workspace-os`, current worktree, base `1ecd12c` with existing work in progress.
- Scope and acceptance: retain the Antwerp map, road traffic and desktop apps. The only map landmarks are the harbor and AP Hogeschool. One container per owned public non-fork repository and one ship per recent eligible public commit. Existing project evidence stays in Experience.
- Complete: the harbor has one accessible panel for public repo links. The AP panel uses the portfolio's education and coursework. The ship path follows the southern harbor approach and Scheldt. Eight commits replay in chronological order at ten-second spacing, eighteen seconds per trip and six seconds between cycles. Repository visibility is checked on each API response, and the old contribution calendar stays disabled.
- Browser evidence: live API returned four repositories and eight unique eligible departures. Brave confirmed both panels opened with Enter and returned focus after Escape, and both opened from a touch-emulated iPhone 16 viewport. Two snapshots confirmed unchanged ship positions while paused. Brave's reduced-motion emulation showed a static map, and standard desktop settings were restored. Impeccable desktop and mobile captures preserved the incumbent map and profile composition.
- Checks: targeted ESLint, TypeScript, `npm run verify`, 12 GitHub and harbor tests, and `git diff --check` passed. Impeccable reported 54 advisories and no higher-severity findings. The harbor tests cover visibility filtering, duplicates, empty and partial responses, timing and the ship hull along the mapped water.
- Next step: review the two landmarks via Explore my city in the local preview. No commit or deployment.
