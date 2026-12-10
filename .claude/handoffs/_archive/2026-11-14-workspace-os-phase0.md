ARCHIVED 2026-12-10: superseded. Phase 0 committed (1ecd12c), chatbot removed since; user closed this handoff. No commit hash for the archive itself.

# Handoff: Workspace OS portfolio revamp, phase 0

Date: 2026-11-14. Branch: `workspace-os` (NOT committed, NOT pushed; main/prod untouched).

## Goal
Replace the YoRHa one-page portfolio with "Workspace OS": own futuristic OS-style portfolio (desktop windows + full-width taskbar, separate phone-OS on mobile). Spec (approved, kept current): docs/workspace-os-spec.md.

## Decisions (user)
- Audience: Devoteam first (intern Feb to May 2027, Brussels, name public), then other employers. No public freelance.
- Positioning: **Student software developer** (AI-native builder dropped; AI mentioned honestly in About).
- Solace (~/Desktop/road_to_ragnarok, public repo github.com/Prometheus1993/solace-os) is the hero window; "Now building" widget shows latest CHANGELOG release (v0.7.0, 13 Nov 2026).
- Chatbot renamed **Winston** (backend prompt still says Pod 042: phase 1).
- Single amber CTA = "Source on GitHub"; CV buttons outline. Own-signature look and font (Geist) decided by user after visual review.
- Removed: blog, /work case studies, Brightest, Wedding Hub case (teaser only), all old experience.

## Status
- Rounds 1-4 built; each qa-engineer PASS. Latest: round 4 PASS (build6.log in session scratchpad; eslint 0, build 0, verify scripts pass, /preview HTML checks).
- /impeccable critique: 19/36 -> 20/32 -> 25/32 (Good). Not persisted (no shell in orchestrator).
- Deferred items: spec section 7b.

## Signature (2026-11-14)
- User approved look; Geist kept. JO monogram rejected. Signature = 3D low-poly Antwerp diorama wallpaper (OSM data, Deurne point at district level, OSM attribution in About).
- Built: scripts/build-antwerp-map.mjs, src/components/workspace/{AntwerpMap,MapLayer,AntwerpMapSvg}.tsx, antwerp-map.{json,svg}; deps three, @react-three/fiber, @react-three/drei. qa PASS (build9.log): initial JS +2.3 KB gzip, 3D chunk lazy 302 KB gzip.
- Untuned (needs eyes): camera framing, light/colour, Scheldt continuity, widget contrast over map, SVG (top-down) vs 3D (oblique) fade mismatch, `ready` not reset after resize remount.
- docs/ai/tasks/codex-3d-monogram.md is obsolete (monogram rejected).
- v2 (user feedback: too dark, inner city, landmarks, no location point): inner-city bbox 51.198-51.248 N, 4.368-4.446 E; 8 OSM landmarks; brighter; Deurne point removed. qa PASS (build11.log). Script fetch takes ~15 min (Overpass).
- Open decisions: full R1 does not fit budget; KMSKA + Het Steen have no OSM height (drawn 9 m default); old centre sparse (3,454 of ~39k buildings); Havenhuis 16 m from levels. Blender landmark models via Codex = later.

## Signature v4 (after grill, spec 7a) - qa PASS build16.log
- Flat line map of Antwerp (full Ring) inline SVG + canvas traffic (20 dots), pause button (MotionContext, localStorage), Sites app, 3D printer (Codex GLB public/models/printer.glb, Printer.tsx + PrinterScene.tsx, self-hosted /draco/). 3D map + monogram brief obsolete.
- Concerns: /preview HTML 150 KB gzip (inline SVG, mobile cost); PNG->3D swap restarts print from empty bed.

## Map v5 (qa PASS build24.log)
- Printer in "Workshop" widget card (left column). Full Ring R1 meet-fitted right of column, map full-bleed via static public/map/antwerp.svg (?v=sha, 159 KB gzip); /preview HTML 5.4 KB gzip. Traffic: 210 dots on a routing graph, spawn/despawn off-screen only (check23.mjs in session scratchpad). Script idempotent (--from-json); antwerp-map.json = source data (not shipped).
- Open: empty patches at 2560/3440 wide (real open land per OSM); map SVG Cache-Control max-age=0 (add immutable header for /map/* in next.config later); Printer.tsx:65 eslint-disable without reason.

## Background DONE (2026-11-15, qa PASS build30.log)
- Linkeroever fill (real OSM ways, no traffic), Leien<->Noorderlaan link (N1 class 1), SNAP 4 m, CONNECT_WAYS (175 OSM ids) in script, Oosterweel construction removed, 260 dots (80 Leien). Empty patches accepted by user. Known: 17 sharp-turn junctions where dots fade in view.
- Next: user wants to work on the other on-screen elements (widgets, windows, taskbar).

## Desktop + intro (2026-11-15, spec 7c) - qa PASS build32/build34
- Widgets removed -> Desktop.tsx (name h1, typed terminal lines, file icons solace/ sites/ about.md workshop.gcode), Contact.tsx, tray icons. CV removed everywhere (PDFs, old site, chatbot resume tool).
- First-visit intro: inline gate script in (os)/layout.tsx head, IntroShell (SSR) + IntroRunner (lazy, in PrinterScene chunk). AboutContent lazy to fit budget.
- Budget: initial JS gzip 243,366 vs self-set limit 243,427 (61 B headroom) -> raise limit or split more before next feature.

## Palette A + cleanup (2026-11-15, spec 7d) - qa PASS build38.log
- Intro removed (rejected). Critique round 4: 22/32. Palette A (Scheldt dusk) in map script + --wos-steel; whoami "student software developer · Antwerp"; Solace boot window docked bottom-right with real screenshot; cascade +24px + focus-to-front; apps = solace, sites, workshop, about, contact only.
- Next: owner visual check, then optional critique round 5 (persist results this time), then commit phase 0 on branch.

## Commit + round 5 (2026-11-15)
- Phase 0 baseline committed: 5257301 on workspace-os (not pushed; .claude/ excluded).
- Critique round 5: 22/32; verdict "style ready, gap is proof". Layout fixes (worth-it SHRINK) uncommitted, qa PASS build40.log: desktop icons removed (taskbar only nav), idle dim 15%, per-app widths, NBSP date, boot Solace top-right below 1280px.
- Deferred: tab order by z, close() functional setState, duplicate window heading (with content round). Next big gap: proof in Solace window (repo button, concrete line), About about the person, mobile phone-OS (phase 1).

## Resize + showcase (2026-11-15) - qa PASS build42.log, uncommitted
- Windows resizable (right/bottom/corner, min 20x14rem) + dblclick maximize; title bars = mono paths (~/solace), descriptive h2s; Solace.tsx/SolaceMedia.tsx/SolaceVideo.tsx with manifest public/sites/solace/media.json (currently 1 image, no video); proof line "78 Vitest test files across 6 workspace packages, with CI and CodeQL on GitHub Actions." (verified); boot Solace dock top-right w-36rem max-h-52% at all widths.
- Initial JS budget raised by operator to 248,000 gzip (now 243,613).
- WAITING ON USER: demo recordings (video 10-20 s + 3-5 screenshots) in ~/Desktop/solace-media/ -> builder compresses (mp4+webm+poster) and fills media.json.

## Open
- USER: visual review of /preview (look, font Geist yes/no, own signature direction). Amber text selection left as is unless user objects.
- Phase 1 per spec section 7 after approval.
- Cleanup: empty dirs .impeccable/live/*.

## Next step
Wait for user's visual verdict. Then: decide font + signature, commit phase 0 on branch (builder), plan phase 1 (content, mobile phone-OS, Winston backend rename, route redirects).
