# Personal About window

- Owner/coordinator: Codex, 2026-11-17; `workspace-os`, base `5257301`. Existing uncommitted work preserved.
- Goal: concise personal introduction for future employers/colleagues, with compact paths to the five landmark experience cards.
- Grill-me decisions confirmed: professional introduction YES; previous retail/management career story NO; 3D printing/training interests YES; contact CTA NO; student combining frontend/backend YES; existing small portrait YES; compact technology/map links YES. User accepted all seven decisions across two rounds; no open design branches.
- Scope: AboutContent only, existing portrait and reveal callbacks reused. Detailed experience cards stay on the map; existing window sizing and OSM attribution retained. No contact/CV button, former-career chronology or invented motivation/personality.
- Facts: read-only `about_facts` inventory identified AP Programming associate degree2025 (with distinction), current fast-track bachelor IT & Software, Brightest internship/tool, Devoteam internship February–May2027, Solace and 3D printing/training. Existing profilepic.png is a tall portrait; use a small CSS crop, no image modification. Source portfolio-data/Desktop/case studies/legacy About.
- Status: complete locally. No commit/push/deployment requested.
- Changes: portrait-led responsive introduction, study/project summary, training/3D-printing interests and five compact map links. Existing landmark callback wiring and OSM attribution retained.
- Executed checks after final edit: `node_modules/.bin/tsc --noEmit`, `node_modules/.bin/eslint src/components/workspace/AboutContent.tsx`, `git diff --check`, and `npm run build -- --webpack` all exit 0. Logs: `/tmp/about-redesign-tsc.log`, `/tmp/about-redesign-eslint.log`, `/tmp/about-redesign-build.log`.
- Native Brave evidence at `localhost:3001/preview`: screenshot confirmed the portrait crop, readable full About layout, all five map links and OSM footer. AX confirmed the new content and no contact CTA/retail story inside About. Backend link minimized About; direct Havenhuis activation displayed Backend details, Escape closed them, and taskbar About reopened the new window.
- Limits: mobile viewport not exercised. Return-key check timed out in the computer-use bridge; no claim of successful keyboard reveal from that attempt. The direct landmark activation and Escape checks succeeded.
- Next step: user review of the local About window.
